package com.mezon.classmanagement.backend.domain_document.component.document_chunk.projection;

public interface DocumentChunkSearchProjection extends DocumentChunkWithDocumentProjection {

	Double getCosineDistance();

	Double getCosineSimilarity();

}
