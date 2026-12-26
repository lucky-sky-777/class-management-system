package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import org.springframework.beans.factory.annotation.Value;
import com.mezon.classmanagement.backend.common.constant.DocumentMetadataKey;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import dev.langchain4j.data.document.Metadata;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.IOException;
import com.mezon.classmanagement.backend.common.util.FileTypeUtils;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import java.io.InputStream;

@Service
@RequiredArgsConstructor
public class UploadStagingService {
	@Value("${upload.user-bytes:1073741824}")
	private long userQuota = 1073741824L;
	@Value("${upload.class-bytes:10737418240}")
	private long classQuota = 10737418240L;

	static final int PART_SIZE = 1024 * 1024;
	private final DocumentService documentService;
	private final JdbcTemplate jdbcTemplate;

	// Commit the document, directory link, job and bytes together before acknowledging this file.
	@Transactional(rollbackFor = Exception.class)
	public Long stage(IngestRequest ingestRequest) throws Exception {
		var multipartFile = ingestRequest.multipartFile();
		String name = FileTypeUtils.displayName(multipartFile.getOriginalFilename());
		String extension = FileTypeUtils.extension(name);
		if (multipartFile.getSize() > FileInspection.MAX_BYTES) throw new GlobalException(GlobalException.Type.TOO_LARGE);
		var metadata = new Metadata()
				.put(DocumentMetadataKey.FILE_NAME, name)
				.put(DocumentMetadataKey.FILE_EXTENSION, extension);
		var document = documentService.create(ingestRequest.creatorUserId(), ingestRequest.classId(), ingestRequest.directoryId(), metadata);
		// The class is locked by create(). Serialize the per-user budget across classes too.
		jdbcTemplate.queryForList("select id from users where id=? for update", ingestRequest.creatorUserId());
		Boolean exceeds = jdbcTemplate.queryForObject("""
			select (select coalesce(sum(file_size),0) from documents where creator_user_id=?) + ? > ?
			or (select coalesce(sum(d.file_size),0) from documents d join directory_documents dd on dd.document_id=d.id
				join directories dir on dir.id=dd.directory_id where dir.class_id=?) + ? > ?
			""", Boolean.class, ingestRequest.creatorUserId(), multipartFile.getSize(), userQuota,
				ingestRequest.classId(), multipartFile.getSize(), classQuota);
		if (Boolean.TRUE.equals(exceeds)) throw new GlobalException(GlobalException.Type.TOO_LARGE);
		jdbcTemplate.update("update documents set file_size=? where id=?", multipartFile.getSize(), document.getId());
		Long jobId = jdbcTemplate.queryForObject("""
				INSERT INTO document_outbox(document_id, storage_path, operation, class_id, file_name, mime_type, file_size)
				VALUES (?, ?, 'UPLOAD', ?, ?, ?, ?) RETURNING id
				""", Long.class, document.getId(), document.getStoragePath(), ingestRequest.classId(),
				document.getFileName(), "application/octet-stream", multipartFile.getSize());

		long total = 0;
		try (InputStream inputStream = multipartFile.getInputStream()) {
			for (int part = 0; ; part++) {
				byte[] bytes = inputStream.readNBytes(PART_SIZE);
				if (bytes.length == 0) break;
				if (total + bytes.length > FileInspection.MAX_BYTES) throw new GlobalException(GlobalException.Type.TOO_LARGE);
				jdbcTemplate.update("INSERT INTO document_upload_parts(job_id, part_number, payload) VALUES (?, ?, ?)",
						jobId, part, bytes);
				total += bytes.length;
			}
		}
		if (total == 0 || total != multipartFile.getSize()) throw new IOException(DocumentExceptionMessage.INCOMPLETE_UPLOAD);
		return document.getId();
	}
}
