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
	private final JdbcTemplate jdbc;
	private final DocumentService documents;
	private final DocumentChunkService chunks;
	private final TagService tags;

	// Each upload creates a new document and immutable object key. Redeliveries share this identity.
	@Transactional
	public boolean claim(RabbitIngestRequest request) {
		return jdbc.update("""
				UPDATE documents SET ingest_started_at = now()
				WHERE id = ? AND storage_path = ? AND status = 'UPLOADING' AND ingest_started_at IS NULL
				""", request.documentId(), request.filePathInS3()) == 1;
	}

	@Transactional(rollbackFor = Exception.class)
	public void complete(Long id, List<DocumentChunk> rows, List<String> text, Vector1536 header) throws Exception {
		var pending = jdbc.queryForList("""
				SELECT id FROM documents WHERE id = ? AND status = 'UPLOADING'
					AND ingest_started_at IS NOT NULL FOR UPDATE
				""", Long.class, id);
		if (pending.isEmpty()) return;
		jdbc.update("DELETE FROM document_chunks WHERE document_id = ?", id);
		chunks.insertBatch(rows);
		tags.autoTag(id, text);
		documents.updateInternal(id, new InternalUpdateDocumentRequestDto(Document.Status.UPLOADED, header));
	}

	@Transactional
	public void fail(Long id) {
		jdbc.update("UPDATE documents SET status = 'ERROR' WHERE id = ? AND status = 'UPLOADING'", id);
	}
}
