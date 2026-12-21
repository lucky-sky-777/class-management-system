package com.mezon.classmanagement.backend.domain.cmeans.projection;

import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;

public interface RecommendationClusterWithEmbeddingProjection extends RecommendationClusterBaseProjection {

	Vector1536 getCenterEmbedding();

}
