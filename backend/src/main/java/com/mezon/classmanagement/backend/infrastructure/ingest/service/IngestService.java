package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import lombok.extern.slf4j.Slf4j;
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
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import dev.langchain4j.data.document.Metadata;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@RequiredArgsConstructor
@Service
public class IngestService {
	private final UploadStagingService staging;
	private final IngestTransactions transactions;
	private final EmbeddingService embeddingService;
	private final S3Service s3Service;
	private final ChunkService chunkService;
	private final ChunkByParagraphWithOverlapStrategy strategy;

	public record UploadResult(String fileName, Long documentId, boolean accepted, String error) {}

	public List<UploadResult> ingestMultiple(List<IngestRequest> requests) {
		List<UploadResult> results = new ArrayList<>();
		for (IngestRequest request : requests) {
			String name = request.multipartFile().getOriginalFilename();
			try {
				results.add(new UploadResult(name, staging.stage(request), true, null));
			} catch (Exception e) {
				log.warn("Cannot stage document in directory {}", request.directoryId(), e);
				results.add(new UploadResult(name, null, false, "Không thể tiếp nhận tệp"));
			}
		}
		return results;
	}

	public void ingestFromRabbit(RabbitIngestRequest request) {
		if (!transactions.claim(request)) return;
		Long id = request.documentId();
		try {
			List<String> text;
			try (InputStream stream = s3Service.getFile(request.filePathInS3())) {
				text = chunkService.getChunkList(strategy, new InputStreamDocumentSource(stream));
			}
			if (text.isEmpty() || text.size() > Short.MAX_VALUE + 1) {
				throw new IllegalArgumentException("Invalid chunk count");
			}

			String name = request.originalFileName();
			var formatted = new ChunkFormatterPipeline(List.of(new GeminiChunkFormatter()))
					.formatList(text, new Metadata().put("fileName", name));
			var vectors = embeddingService.embedMultipleDocumentText(name, formatted);
			if (vectors.size() != text.size()) throw new IllegalStateException("Incorrect embedding count");

			List<DocumentChunk> rows = new ArrayList<>(text.size());
			for (int i = 0; i < text.size(); i++) {
				rows.add(DocumentChunk.builder()
						.document(Document.create(id))
						.index((short) i)
						.content(text.get(i))
						.embedding(new Vector1536(vectors.get(i).getValues()))
						.build());
			}
			String header = text.size() >= 2 ? text.getFirst() + " " + text.get(1) : text.getFirst();
			var vector = new Vector1536(embeddingService.embedSingleDocumentText(name, header).getValues());
			transactions.complete(id, rows, text, vector);
		} catch (Exception e) {
			log.error("Ingest failed for document {}", id, e);
			transactions.fail(id);
		}
	}
}
