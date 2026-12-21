package com.mezon.classmanagement.backend.domain.document.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;

public interface DocumentEmbeddingProjection extends IdProjection {

	Vector1536 getEmbedding();

}
