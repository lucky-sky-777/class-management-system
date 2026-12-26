package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.domain.document.dto.request.InternalUpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.service.DocumentChunkService;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class IngestTransactions {
	private final JdbcTemplate jdbcTemplate;
	private final DocumentService documentService;
	private final DocumentChunkService documentChunkService;
	private final TagService tagService;

	// A timed-out worker must never finish or fail a subsequent retry of the same document.
	@Transactional
	public Optional<Timestamp> claim(RabbitIngestRequest rabbitIngestRequest) {
		return jdbcTemplate.queryForList("""
				UPDATE documents d SET ingest_started_at = clock_timestamp()
				WHERE d.id = ? AND d.ingest_generation = ? AND d.storage_path = ? AND d.file_name = ?
					AND d.status = 'UPLOADING' AND d.ingest_started_at IS NULL
					AND EXISTS (
						SELECT 1 FROM directory_documents dd
						JOIN directories dir ON dir.id = dd.directory_id
						WHERE dd.document_id = d.id AND dir.class_id = ?
					)
				RETURNING ingest_started_at
				""", Timestamp.class, rabbitIngestRequest.documentId(), rabbitIngestRequest.generation(),
				rabbitIngestRequest.filePathInS3(),
				rabbitIngestRequest.originalFileName(), rabbitIngestRequest.classId()).stream().findFirst();
	}

	@Transactional(rollbackFor = Exception.class)
	public void complete(Long id, Timestamp startedAt, List<DocumentChunk> rows, List<String> text, String mime, long size) throws Exception {
		var pending = jdbcTemplate.queryForList("""
				SELECT id FROM documents WHERE id = ? AND status = 'UPLOADING'
					AND ingest_started_at = ? FOR UPDATE
				""", Long.class, id, startedAt);
		if (pending.isEmpty()) return;
		jdbcTemplate.update("DELETE FROM document_chunks WHERE document_id = ?", id);
		documentChunkService.insertBatch(rows);
		tagService.autoTag(id, text);
		jdbcTemplate.update("""
			update documents set file_mime=?,file_size=?,scan_status='PASSED',moderation_status='PASSED',
				ai_status=case when c.external_ai_enabled then 'PENDING' else 'DISABLED' end
			from directory_documents dd join directories dir on dir.id=dd.directory_id
			join classes c on c.id=dir.class_id where documents.id=dd.document_id and documents.id=?
			""", mime, size, id);
		documentService.updateInternal(id, new InternalUpdateDocumentRequestDto(Document.Status.UPLOADED, null));
		jdbcTemplate.update("""
			insert into ai_jobs(document_id) values (?)
			on conflict(document_id) do update set generation=gen_random_uuid(), attempts=0,next_attempt=now()
			""", id);
	}

	@Transactional
	public void reject(Long id, Timestamp startedAt, boolean moderation) {
		jdbcTemplate.update("""
			update documents set status='ERROR',scan_status=?,moderation_status=?
			where id=? and status='UPLOADING' and ingest_started_at=?
			""", moderation ? "PASSED" : "REJECTED", moderation ? "REJECTED" : "PENDING", id, startedAt);
	}

	@Transactional
	public void fail(Long id, Timestamp startedAt) {
		jdbcTemplate.update("""
				UPDATE documents SET status = 'ERROR'
				WHERE id = ? AND status = 'UPLOADING' AND ingest_started_at = ?
				""", id, startedAt);
	}
}
