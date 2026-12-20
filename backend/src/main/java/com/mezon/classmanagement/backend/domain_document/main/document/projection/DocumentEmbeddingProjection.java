package com.mezon.classmanagement.backend.domain_document.main.document.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain_document.component.vector.entity.impl.Vector1536;

public interface DocumentEmbeddingProjection extends IdProjection {

	Vector1536 getEmbedding();

}
