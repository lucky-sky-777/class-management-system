package com.mezon.classmanagement.backend.domain_document.main.document_action.projection;

import com.mezon.classmanagement.backend.domain_document.component.vector.entity.impl.Vector1536;

public interface DocumentActionWithEmbeddingProjection extends DocumentActionProjection {

	Vector1536 getDocumentEmbedding();

}
