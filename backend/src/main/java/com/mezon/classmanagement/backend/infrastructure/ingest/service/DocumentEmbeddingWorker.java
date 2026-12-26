package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.constant.DocumentMetadataKey;
import com.mezon.classmanagement.backend.infrastructure.chunk.formatter.ChunkFormatterPipeline;
import com.mezon.classmanagement.backend.infrastructure.chunk.formatter.impl.GeminiChunkFormatter;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import com.pgvector.PGvector;
import dev.langchain4j.data.document.Metadata;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
public class DocumentEmbeddingWorker {

	private final JdbcTemplate jdbcTemplate;
	private final TransactionTemplate transactionTemplate;
	private final S3Service s3Service;
	private final EmbeddingService embeddingService;
	private final boolean enabled;
	private final int batchSize;
	private final long batchDelayMs;
	private final long retryDelaySeconds;

	record CandidateDocument(long id, String fileName, String storagePath, Object embedding) {}
	record ChunkRow(long id, short index, String content, Object embedding) {}
	record PendingChunk(long id, String formattedContent) {}

	@Autowired
	public DocumentEmbeddingWorker(
			JdbcTemplate jdbcTemplate,
			TransactionTemplate transactionTemplate,
			S3Service s3Service,
			EmbeddingService embeddingService,
			@Value("${embedding.worker.enabled:true}") boolean enabled,
			@Value("${embedding.worker.batch-size:10}") int batchSize,
			@Value("${embedding.worker.batch-delay-ms:5000}") long batchDelayMs,
			@Value("${embedding.worker.retry-delay-seconds:60}") long retryDelaySeconds
	) {
		this.jdbcTemplate = jdbcTemplate;
		this.transactionTemplate = transactionTemplate;
		this.s3Service = s3Service;
		this.embeddingService = embeddingService;
		this.enabled = enabled;
		this.batchSize = Math.max(1, batchSize);
		this.batchDelayMs = Math.max(0L, batchDelayMs);
		this.retryDelaySeconds = Math.max(1L, retryDelaySeconds);
	}

	@Scheduled(fixedDelayString = "${embedding.worker.delay-ms:10000}", scheduler = "documentEmbeddingScheduler")
	public void runNext() {
		if (!enabled) return;
		try {
			processNext();
		} catch (Exception exception) {
			log.error("Unexpected error in document embedding worker", exception);
		}
	}

	public boolean processNext() {
		List<CandidateDocument> candidates = jdbcTemplate.query("""
				SELECT d.id, d.file_name, d.storage_path, d.embedding
				FROM documents d
				WHERE d.status = 'UPLOADED'
					AND d.embedding_status = 'PENDING'
					AND d.storage_path IS NOT NULL
					AND d.embedding_next_attempt <= now()
					AND EXISTS (SELECT 1 FROM document_chunks dc WHERE dc.document_id = d.id)
				ORDER BY d.embedding_next_attempt ASC, d.created_at ASC, d.id ASC
				LIMIT 1
				""", (rs, rowNum) -> new CandidateDocument(
				rs.getLong("id"),
				rs.getString("file_name"),
				rs.getString("storage_path"),
				rs.getObject("embedding")
		));
		if (candidates.isEmpty()) return false;

		CandidateDocument candidate = candidates.getFirst();
		try {
			if (!s3Service.documentExists(candidate.storagePath())) {
				System.out.printf(
						"[EMBEDDING_ERROR][MISSING_S3] documentId=%d fileName=%s storagePath=%s retryIn=%ds%n",
						candidate.id(),
						candidate.fileName(),
						candidate.storagePath(),
						retryDelaySeconds
				);
				log.warn("Deferring embedding for document {}: S3 object missing at {}", candidate.id(), candidate.storagePath());
				deferRetry(candidate.id());
				return true;
			}

			List<ChunkRow> chunks = jdbcTemplate.query("""
					SELECT id, "index", content, embedding
					FROM document_chunks
					WHERE document_id = ?
					ORDER BY "index" ASC
					""", (rs, rowNum) -> new ChunkRow(
					rs.getLong("id"),
					rs.getShort("index"),
					rs.getString("content"),
					rs.getObject("embedding")
			), candidate.id());
			if (chunks.isEmpty()) return false;

			List<String> rawContents = chunks.stream().map(ChunkRow::content).toList();
			List<String> formattedChunks = new ChunkFormatterPipeline(List.of(new GeminiChunkFormatter()))
					.formatList(rawContents, new Metadata().put(DocumentMetadataKey.FILE_NAME, candidate.fileName()));

			List<PendingChunk> pendingChunks = new ArrayList<>();
			for (int i = 0; i < chunks.size(); i++) {
				if (isZeroVector(chunks.get(i).embedding())) {
					pendingChunks.add(new PendingChunk(chunks.get(i).id(), formattedChunks.get(i)));
				}
			}

			boolean embeddedAnyChunk = false;
			for (int start = 0; start < pendingChunks.size(); start += batchSize) {
				int end = Math.min(start + batchSize, pendingChunks.size());
				List<PendingChunk> batch = pendingChunks.subList(start, end);
				List<String> batchFormatted = batch.stream().map(PendingChunk::formattedContent).toList();

				List<BaseVector> vectors = embeddingService.embedMultipleText(batchFormatted);
				if (vectors.size() != batch.size()) {
					throw new IllegalStateException("Expected " + batch.size() + " chunk embeddings but received " + vectors.size());
				}

				List<Vector1536> validated = new ArrayList<>(batch.size());
				for (BaseVector vector : vectors) {
					validated.add(new Vector1536(vector.getValues()));
				}

				Boolean persisted = transactionTemplate.execute(status -> {
					List<Long> locked = jdbcTemplate.queryForList("""
							SELECT id FROM documents
							WHERE id = ? AND status = 'UPLOADED' AND embedding_status = 'PENDING'
							FOR UPDATE
							""", Long.class, candidate.id());
					if (locked.isEmpty()) return false;
					List<Object[]> params = new ArrayList<>(batch.size());
					for (int k = 0; k < batch.size(); k++) {
						params.add(new Object[]{new PGvector(validated.get(k).getValues()), batch.get(k).id(), candidate.id()});
					}
					jdbcTemplate.batchUpdate("UPDATE document_chunks SET embedding = ? WHERE id = ? AND document_id = ?", params);
					return true;
				});
				if (!Boolean.TRUE.equals(persisted)) return true;

				embeddedAnyChunk = true;
				if (end < pendingChunks.size() && batchDelayMs > 0) {
					Thread.sleep(batchDelayMs);
				}
			}

			if (isZeroVector(candidate.embedding())) {
				if (embeddedAnyChunk && batchDelayMs > 0) {
					Thread.sleep(batchDelayMs);
				}
				String header = rawContents.size() >= 2
						? rawContents.getFirst() + " " + rawContents.get(1)
						: rawContents.getFirst();
				Vector1536 docVector = new Vector1536(
						embeddingService.embedSingleDocumentText(candidate.fileName(), header).getValues()
				);
				transactionTemplate.executeWithoutResult(status -> jdbcTemplate.update("""
						UPDATE documents
						SET embedding = ?, embedding_status = 'READY'
						WHERE id = ? AND status = 'UPLOADED' AND embedding_status = 'PENDING'
						""", new PGvector(docVector.getValues()), candidate.id()));
			} else {
				transactionTemplate.executeWithoutResult(status -> jdbcTemplate.update("""
						UPDATE documents
						SET embedding_status = 'READY'
						WHERE id = ? AND status = 'UPLOADED' AND embedding_status = 'PENDING'
						""", candidate.id()));
			}
			return true;
		} catch (InterruptedException interruptedException) {
			Thread.currentThread().interrupt();
			deferRetry(candidate.id());
			return true;
		} catch (Exception failure) {
			Throwable root = failure;
			while (root.getCause() != null && root.getCause() != root) {
				root = root.getCause();
			}
			System.out.printf(
					"[EMBEDDING_ERROR][FAILED] documentId=%d fileName=%s storagePath=%s retryIn=%ds error=%s: %s (rootCause=%s: %s)%n",
					candidate.id(),
					candidate.fileName(),
					candidate.storagePath(),
					retryDelaySeconds,
					failure.getClass().getSimpleName(),
					failure.getMessage(),
					root.getClass().getSimpleName(),
					root.getMessage()
			);
			log.warn("Embedding failed for document {}; will retry in {}s: {}",
					candidate.id(), retryDelaySeconds, failure.getMessage());
			deferRetry(candidate.id());
			return true;
		}
	}

	private void deferRetry(long documentId) {
		jdbcTemplate.update("""
				UPDATE documents
				SET embedding_next_attempt = now() + (? * interval '1 second')
				WHERE id = ? AND status = 'UPLOADED' AND embedding_status = 'PENDING'
				""", retryDelaySeconds, documentId);
	}

	static boolean isZeroVector(Object rawVector) {
		if (rawVector == null) return true;
		float[] values;
		if (rawVector instanceof float[] array) {
			values = array;
		} else if (rawVector instanceof PGvector pgVector) {
			values = pgVector.toArray();
		} else if (rawVector instanceof Vector1536 vector1536) {
			values = vector1536.getValues();
		} else if (rawVector instanceof BaseVector baseVector) {
			values = baseVector.getValues();
		} else {
			String text = rawVector.toString();
			if (text == null || text.isBlank()) return true;
			try {
				values = new PGvector(text).toArray();
			} catch (SQLException exception) {
				throw new IllegalArgumentException("Invalid vector representation", exception);
			}
		}
		if (values == null || values.length == 0) return true;
		for (float value : values) {
			if (value != 0.0f) return false;
		}
		return true;
	}
}
