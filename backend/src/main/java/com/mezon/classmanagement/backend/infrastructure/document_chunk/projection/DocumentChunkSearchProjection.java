package com.mezon.classmanagement.backend.infrastructure.document_chunk.projection;

public interface DocumentChunkSearchProjection extends DocumentChunkWithDocumentProjection {

	Double getCosineDistance();

	Double getCosineSimilarity();

}
