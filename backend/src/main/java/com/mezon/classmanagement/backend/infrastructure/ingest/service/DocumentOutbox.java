package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.constant.DocumentMetadataKey;
import com.mezon.classmanagement.backend.config.s3.S3Config;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.rabbitmq.FileProducer;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import dev.langchain4j.data.document.Metadata;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.SequenceInputStream;
import java.util.Enumeration;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentOutbox {
	private final JdbcTemplate jdbcTemplate;
	private final S3Service s3Service;
	private final FileProducer fileProducer;

	record Job(long id, long documentId, String path, String operation, long classId,
			   String fileName, String mime, long size, int attempts) {}

	// Never let a delete overtake an in-flight upload, even with several application instances.
	@Transactional
	public boolean processNext() {
		var jobs = jdbcTemplate.query("""
				SELECT j.* FROM document_outbox j
				WHERE j.next_attempt <= now() AND NOT EXISTS (
					SELECT 1 FROM document_outbox prior
					WHERE prior.document_id = j.document_id AND prior.id < j.id)
				ORDER BY j.next_attempt, j.id LIMIT 1 FOR UPDATE OF j SKIP LOCKED
				""", (rs, i) -> new Job(rs.getLong("id"), rs.getLong("document_id"),
				rs.getString("storage_path"), rs.getString("operation"), rs.getLong("class_id"),
				rs.getString("file_name"), rs.getString("mime_type"), rs.getLong("file_size"), rs.getInt("attempts")));
		if (jobs.isEmpty()) return false;
		Job job = jobs.getFirst();
		try {
			if ("DELETE".equals(job.operation())) {
				s3Service.deleteDocumentObject(job.path());
			} else if (awaitingIngest(job)) {
				if ("UPLOAD".equals(job.operation())) {
					upload(job);
					jdbcTemplate.update("DELETE FROM document_upload_parts WHERE job_id = ?", job.id());
					jdbcTemplate.update("UPDATE document_outbox SET operation = 'PUBLISH', attempts = 0 WHERE id = ?", job.id());
					return true;
				}
				fileProducer.send(new RabbitIngestRequest(job.classId(), job.documentId(), job.path(), job.fileName()));
			}
		} catch (Exception exception) {
			log.warn("Document job {} failed at {} (attempt {})", job.id(), job.operation(), job.attempts() + 1, exception);
			if ("DELETE".equals(job.operation()) || job.attempts() < 2) {
				jdbcTemplate.update("""
						UPDATE document_outbox SET attempts = attempts + 1,
						next_attempt = now() + (? * interval '1 second') WHERE id = ?
						""", 1 << Math.min(job.attempts(), 10), job.id());
				return true;
			}
			// A lost publisher confirmation may still have reached a consumer.
			jdbcTemplate.update("""
					UPDATE documents SET status = 'ERROR'
					WHERE id = ? AND status = 'UPLOADING' AND ingest_started_at IS NULL
					""", job.documentId());
		}
		jdbcTemplate.update("DELETE FROM document_outbox WHERE id = ?", job.id());
		return true;
	}

	private boolean awaitingIngest(Job job) {
		return Boolean.TRUE.equals(jdbcTemplate.queryForObject("""
				SELECT EXISTS (SELECT FROM documents WHERE id = ? AND storage_path = ?
					AND status = 'UPLOADING' AND ingest_started_at IS NULL)
				""", Boolean.class, job.documentId(), job.path()));
	}

	private void upload(Job job) throws Exception {
		Metadata metadata = new Metadata()
				.put(DocumentMetadataKey.FILE_MIME_TYPE, job.mime())
				.put(DocumentMetadataKey.FILE_SIZE, job.size());
		// Read one part at a time, without retaining a multipart request or a temporary file.
		Enumeration<InputStream> enumeration = new Enumeration<>() {
			int index;

			public boolean hasMoreElements() {
				return (long) index * UploadStagingService.PART_SIZE < job.size();
			}

			public InputStream nextElement() {
				byte[] bytes = jdbcTemplate.queryForObject("""
						SELECT payload FROM document_upload_parts WHERE job_id = ? AND part_number = ?
						""", byte[].class, job.id(), index++);
				return new ByteArrayInputStream(bytes);
			}
		};
		try (var sequenceInputStream = new SequenceInputStream(enumeration)) {
			s3Service.createFile(S3Config.Bucket.ROOT, job.path(), sequenceInputStream, metadata);
		}
	}
}
