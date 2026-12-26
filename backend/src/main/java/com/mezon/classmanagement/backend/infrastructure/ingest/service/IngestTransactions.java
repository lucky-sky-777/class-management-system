package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.domain.document.dto.request.InternalUpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.service.DocumentChunkService;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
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
				WHERE d.id = ? AND d.storage_path = ? AND d.file_name = ?
					AND d.status = 'UPLOADING' AND d.ingest_started_at IS NULL
					AND EXISTS (
						SELECT 1 FROM directory_documents dd
						JOIN directories dir ON dir.id = dd.directory_id
						WHERE dd.document_id = d.id AND dir.class_id = ?
					)
				RETURNING ingest_started_at
				""", Timestamp.class, rabbitIngestRequest.documentId(), rabbitIngestRequest.filePathInS3(),
				rabbitIngestRequest.originalFileName(), rabbitIngestRequest.classId()).stream().findFirst();
	}

	@Transactional(rollbackFor = Exception.class)
	public void complete(Long id, Timestamp startedAt, List<DocumentChunk> rows, List<String> text, Vector1536 vector1536) throws Exception {
		var pending = jdbcTemplate.queryForList("""
				SELECT id FROM documents WHERE id = ? AND status = 'UPLOADING'
					AND ingest_started_at = ? FOR UPDATE
				""", Long.class, id, startedAt);
		if (pending.isEmpty()) return;
		jdbcTemplate.update("DELETE FROM document_chunks WHERE document_id = ?", id);
		documentChunkService.insertBatch(rows);
		tagService.autoTag(id, text);
		documentService.updateInternal(
				id,
				new InternalUpdateDocumentRequestDto(Document.Status.UPLOADED, vector1536, Document.EmbeddingStatus.PENDING)
		);
		jdbcTemplate.update("UPDATE documents SET embedding_next_attempt = now() WHERE id = ?", id);
	}

	@Transactional
	public void fail(Long id, Timestamp startedAt) {
		jdbcTemplate.update("""
				UPDATE documents SET status = 'ERROR'
				WHERE id = ? AND status = 'UPLOADING' AND ingest_started_at = ?
				""", id, startedAt);
	}
}
