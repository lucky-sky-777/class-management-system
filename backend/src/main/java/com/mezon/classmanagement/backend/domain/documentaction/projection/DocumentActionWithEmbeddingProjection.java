package com.mezon.classmanagement.backend.domain.documentaction.projection;

import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;

public interface DocumentActionWithEmbeddingProjection extends DocumentActionProjection {

	Vector1536 getDocumentEmbedding();

}
