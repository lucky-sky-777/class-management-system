package com.mezon.classmanagement.backend.infrastructure.document_chunk.projection;

public interface DocumentChunkWithDocumentProjection extends DocumentChunkBaseProjection {

	String getDocumentTitle();

	String getDocumentFileName();

}
