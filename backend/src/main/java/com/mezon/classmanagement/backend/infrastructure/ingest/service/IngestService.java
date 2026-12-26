package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.util.FileTypeUtils;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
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
	private final FileInspection inspection;
	private final S3Service s3Service;

	public record UploadResult(String fileName, Long documentId, boolean accepted, String error) {}

	public List<UploadResult> ingestMultiple(List<IngestRequest> requests) {
		List<UploadResult> results = new ArrayList<>();
		for (IngestRequest ingestRequest : requests) {
			String name = FileTypeUtils.displayName(ingestRequest.multipartFile().getOriginalFilename());
			try {
				results.add(new UploadResult(name, uploadStagingService.stage(ingestRequest), true, null));
			} catch (AccessDeniedException | GlobalException denied) {
				throw denied;
			} catch (Exception exception) {
				log.warn("Cannot stage document in directory {}", ingestRequest.directoryId());
				results.add(new UploadResult(name, null, false, CommonExceptionMessage.UPLOAD_FAILED));
			}
		}

		return results;
	}

	public void ingestFromRabbit(RabbitIngestRequest rabbitIngestRequest) {
		var claim = ingestTransactions.claim(rabbitIngestRequest);
		if (claim.isEmpty()) return;

		Long documentId = rabbitIngestRequest.documentId();
		try (InputStream stream = s3Service.getFile(rabbitIngestRequest.filePathInS3())) {
			var checked = inspection.inspect(stream, rabbitIngestRequest.originalFileName(), FileInspection.MAX_BYTES);
			List<DocumentChunk> rows = new ArrayList<>(checked.chunks().size());
			for (int i = 0; i < checked.chunks().size(); i++) {
				rows.add(DocumentChunk.builder().document(Document.create(documentId))
						.index((short) i).content(checked.chunks().get(i)).build());
			}
			ingestTransactions.complete(documentId, claim.get(), rows, checked.chunks(), checked.mime(), checked.size());
		} catch (FileInspection.Rejected rejected) {
			ingestTransactions.reject(documentId, claim.get(), rejected.moderation);
		} catch (Exception unavailable) {
			log.warn("ingest_failed documentId={} type={}", documentId, unavailable.getClass().getSimpleName());
			ingestTransactions.fail(documentId, claim.get());
		}
	}
}
