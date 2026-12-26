package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.infrastructure.chunk.service.ChunkService;
import com.mezon.classmanagement.backend.infrastructure.chunk.strategy.impl.ChunkByParagraphWithOverlapStrategy;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.infrastructure.document_source.impl.InputStreamDocumentSource;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@RequiredArgsConstructor
@Service
public class IngestService {

	private static final int MAX_CHUNKS = Short.MAX_VALUE + 1;

	private final UploadStagingService uploadStagingService;
	private final IngestTransactions ingestTransactions;
	private final S3Service s3Service;
	private final ChunkService chunkService;
	private final ChunkByParagraphWithOverlapStrategy chunkByParagraphWithOverlapStrategy;

	public record UploadResult(String fileName, Long documentId, boolean accepted, String error) {}

	public List<UploadResult> ingestMultiple(List<IngestRequest> requests) {
		List<UploadResult> results = new ArrayList<>();
		for (IngestRequest ingestRequest : requests) {
			String name = ingestRequest.multipartFile().getOriginalFilename();
			try {
				results.add(new UploadResult(name, uploadStagingService.stage(ingestRequest), true, null));
			} catch (AccessDeniedException denied) {
				throw denied;
			} catch (Exception exception) {
				System.out.printf(
						"[INGEST_ERROR][STAGE] classId=%s directoryId=%s fileName=%s size=%d error=%s: %s (rootCause=%s)%n",
						ingestRequest.classId(),
						ingestRequest.directoryId(),
						name,
						ingestRequest.multipartFile().getSize(),
						exception.getClass().getSimpleName(),
						exception.getMessage(),
						rootCauseSummary(exception)
				);
				log.warn("Cannot stage document in directory {}", ingestRequest.directoryId(), exception);
				results.add(new UploadResult(name, null, false, CommonExceptionMessage.UPLOAD_FAILED));
			}
		}

		return results;
	}

	public void ingestFromRabbit(RabbitIngestRequest rabbitIngestRequest) {
		var claim = ingestTransactions.claim(rabbitIngestRequest);
		if (claim.isEmpty()) return;

		Long documentId = rabbitIngestRequest.documentId();
		try {
			List<String> chunks = readChunks(rabbitIngestRequest.filePathInS3());
			List<DocumentChunk> documentChunks = new ArrayList<>(chunks.size());
			for (int chunkIndex = 0; chunkIndex < chunks.size(); chunkIndex++) {
				documentChunks.add(DocumentChunk.builder()
						.document(Document.create(documentId))
						.index((short) chunkIndex)
						.content(chunks.get(chunkIndex))
						.embedding(new Vector1536())
						.build());
			}

			ingestTransactions.complete(documentId, claim.get(), documentChunks, chunks, new Vector1536());
		} catch (Exception exception) {
			System.out.printf(
					"[INGEST_ERROR][RABBIT] documentId=%s classId=%s fileName=%s storagePath=%s error=%s: %s (rootCause=%s)%n",
					documentId,
					rabbitIngestRequest.classId(),
					rabbitIngestRequest.originalFileName(),
					rabbitIngestRequest.filePathInS3(),
					exception.getClass().getSimpleName(),
					exception.getMessage(),
					rootCauseSummary(exception)
			);
			log.error("Ingest failed for document {}", documentId, exception);
			ingestTransactions.fail(documentId, claim.get());
		}
	}

	private List<String> readChunks(String storagePath) throws Exception {
		List<String> chunks;
		try (InputStream inputStream = s3Service.getFile(storagePath)) {
			chunks = chunkService.getChunkList(chunkByParagraphWithOverlapStrategy, new InputStreamDocumentSource(inputStream));
		}

		if (chunks.isEmpty() || chunks.size() > MAX_CHUNKS) {
			throw new IllegalArgumentException(DocumentExceptionMessage.INVALID_CHUNK_COUNT);
		}

		return chunks;
	}

	private static String rootCauseSummary(Throwable throwable) {
		Throwable root = throwable;
		while (root.getCause() != null && root.getCause() != root) {
			root = root.getCause();
		}
		return root.getClass().getSimpleName() + ": " + root.getMessage();
	}
}
