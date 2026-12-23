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

import java.util.List;

@Service
@RequiredArgsConstructor
public class IngestTransactions {
	private final JdbcTemplate jdbcTemplate;
	private final DocumentService documentService;
	private final DocumentChunkService documentChunkService;
	private final TagService tagService;

	// Each upload creates a new document and immutable object key. Redeliveries share this identity.
	@Transactional
	public boolean claim(RabbitIngestRequest rabbitIngestRequest) {
		return jdbcTemplate.update("""
				UPDATE documents SET ingest_started_at = now()
				WHERE id = ? AND storage_path = ? AND status = 'UPLOADING' AND ingest_started_at IS NULL
				""", rabbitIngestRequest.documentId(), rabbitIngestRequest.filePathInS3()) == 1;
	}

	@Transactional(rollbackFor = Exception.class)
	public void complete(Long id, List<DocumentChunk> rows, List<String> text, Vector1536 vector1536) throws Exception {
		var pending = jdbcTemplate.queryForList("""
				SELECT id FROM documents WHERE id = ? AND status = 'UPLOADING'
					AND ingest_started_at IS NOT NULL FOR UPDATE
				""", Long.class, id);
		if (pending.isEmpty()) return;
		jdbcTemplate.update("DELETE FROM document_chunks WHERE document_id = ?", id);
		documentChunkService.insertBatch(rows);
		tagService.autoTag(id, text);
		documentService.updateInternal(id, new InternalUpdateDocumentRequestDto(Document.Status.UPLOADED, vector1536));
	}

	@Transactional
	public void fail(Long id) {
		jdbcTemplate.update("UPDATE documents SET status = 'ERROR' WHERE id = ? AND status = 'UPLOADING'", id);
	}
}
