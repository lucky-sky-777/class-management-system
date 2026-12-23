package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.constant.DocumentMetadataKey;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import dev.langchain4j.data.document.Metadata;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStream;

@Service
@RequiredArgsConstructor
public class UploadStagingService {
	static final int PART_SIZE = 1024 * 1024;
	private final DocumentService documentService;
	private final JdbcTemplate jdbcTemplate;

	// Commit the document, directory link, job and bytes together before acknowledging this file.
	@Transactional(rollbackFor = Exception.class)
	public Long stage(IngestRequest ingestRequest) throws Exception {
		var multipartFile = ingestRequest.multipartFile();
		var metadata = new Metadata()
				.put(DocumentMetadataKey.FILE_NAME, multipartFile.getOriginalFilename())
				.put(DocumentMetadataKey.FILE_EXTENSION, FileUtils.getExtension(multipartFile));
		var document = documentService.create(ingestRequest.creatorUserId(), ingestRequest.classId(), ingestRequest.directoryId(), metadata);
		Long jobId = jdbcTemplate.queryForObject("""
				INSERT INTO document_outbox(document_id, storage_path, operation, class_id, file_name, mime_type, file_size)
				VALUES (?, ?, 'UPLOAD', ?, ?, ?, ?) RETURNING id
				""", Long.class, document.getId(), document.getStoragePath(), ingestRequest.classId(),
				document.getFileName(), FileUtils.detectMimeTypeFromMultipartFile(multipartFile), multipartFile.getSize());

		long total = 0;
		try (InputStream inputStream = multipartFile.getInputStream()) {
			for (int part = 0; ; part++) {
				byte[] bytes = inputStream.readNBytes(PART_SIZE);
				if (bytes.length == 0) break;
				jdbcTemplate.update("INSERT INTO document_upload_parts(job_id, part_number, payload) VALUES (?, ?, ?)",
						jobId, part, bytes);
				total += bytes.length;
			}
		}
		if (total == 0 || total != multipartFile.getSize()) throw new IOException(DocumentExceptionMessage.INCOMPLETE_UPLOAD);
		return document.getId();
	}
}
