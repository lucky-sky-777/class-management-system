package com.mezon.classmanagement.backend.domain_document.main.c_means.projection;

import com.mezon.classmanagement.backend.domain_document.component.vector.entity.impl.Vector1536;

public interface RecommendationClusterWithEmbeddingProjection extends RecommendationClusterBaseProjection {

	Vector1536 getCenterEmbedding();

}
