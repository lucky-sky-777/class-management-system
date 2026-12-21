package com.mezon.classmanagement.backend.domain.cmeans.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;

public interface RecommendationClusterBaseProjection extends IdProjection {

	Long getModelId();

	Integer getClusterIndex();

}
