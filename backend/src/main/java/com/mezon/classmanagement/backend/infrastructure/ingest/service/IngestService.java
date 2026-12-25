package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.constant.DocumentMetadataKey;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.infrastructure.chunk.formatter.ChunkFormatterPipeline;
import com.mezon.classmanagement.backend.infrastructure.chunk.formatter.impl.GeminiChunkFormatter;
import com.mezon.classmanagement.backend.infrastructure.chunk.service.ChunkService;
import com.mezon.classmanagement.backend.infrastructure.chunk.strategy.impl.ChunkByParagraphWithOverlapStrategy;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.infrastructure.document_source.impl.InputStreamDocumentSource;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import dev.langchain4j.data.document.Metadata;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.security.access.AccessDeniedException;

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
	private final EmbeddingService embeddingService;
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
			String fileName = rabbitIngestRequest.originalFileName();
			List<DocumentChunk> documentChunks = embedChunks(documentId, fileName, chunks);

			String header = chunks.size() >= 2 ? chunks.getFirst() + " " + chunks.get(1) : chunks.getFirst();
			Vector1536 vector1536 = new Vector1536(embeddingService.embedSingleDocumentText(fileName, header).getValues());
			ingestTransactions.complete(documentId, claim.get(), documentChunks, chunks, vector1536);
		} catch (Exception exception) {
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

	private List<DocumentChunk> embedChunks(Long documentId, String fileName, List<String> chunks) throws Exception {
		List<String> formattedChunks = new ChunkFormatterPipeline(List.of(new GeminiChunkFormatter()))
				.formatList(chunks, new Metadata().put(DocumentMetadataKey.FILE_NAME, fileName));
		List<BaseVector> vectors = embeddingService.embedMultipleDocumentText(fileName, formattedChunks);
		if (vectors.size() != chunks.size()) {
			throw new IllegalStateException(DocumentExceptionMessage.INCORRECT_EMBEDDING_COUNT);
		}

		List<DocumentChunk> documentChunks = new ArrayList<>(chunks.size());
		for (int chunkIndex = 0; chunkIndex < chunks.size(); chunkIndex++) {
			documentChunks.add(DocumentChunk.builder()
					.document(Document.create(documentId))
					.index((short) chunkIndex)
					.content(chunks.get(chunkIndex))
					.embedding(new Vector1536(vectors.get(chunkIndex).getValues()))
					.build());
		}

		return documentChunks;
	}
}
