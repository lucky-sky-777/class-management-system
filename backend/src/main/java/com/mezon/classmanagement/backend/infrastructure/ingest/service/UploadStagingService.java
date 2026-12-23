package com.mezon.classmanagement.backend.infrastructure.ingest.service;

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
	private final DocumentService documents;
	private final JdbcTemplate jdbc;

	// Commit the document, directory link, job and bytes together before acknowledging this file.
	@Transactional(rollbackFor = Exception.class)
	public Long stage(IngestRequest request) throws Exception {
		var file = request.multipartFile();
		var metadata = new Metadata()
				.put("fileName", file.getOriginalFilename())
				.put("fileExtension", FileUtils.getExtension(file));
		var document = documents.create(request.creatorUserId(), request.classId(), request.directoryId(), metadata);
		Long jobId = jdbc.queryForObject("""
				INSERT INTO document_outbox(document_id, storage_path, operation, class_id, file_name, mime_type, file_size)
				VALUES (?, ?, 'UPLOAD', ?, ?, ?, ?) RETURNING id
				""", Long.class, document.getId(), document.getStoragePath(), request.classId(),
				document.getFileName(), FileUtils.detectMimeTypeFromMultipartFile(file), file.getSize());

		long total = 0;
		try (InputStream input = file.getInputStream()) {
			for (int part = 0; ; part++) {
				byte[] bytes = input.readNBytes(PART_SIZE);
				if (bytes.length == 0) break;
				jdbc.update("INSERT INTO document_upload_parts(job_id, part_number, payload) VALUES (?, ?, ?)",
						jobId, part, bytes);
				total += bytes.length;
			}
		}
		if (total == 0 || total != file.getSize()) throw new IOException("Incomplete upload");
		return document.getId();
	}
}
