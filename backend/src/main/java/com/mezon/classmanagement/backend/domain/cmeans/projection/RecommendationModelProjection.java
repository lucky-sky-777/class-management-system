package com.mezon.classmanagement.backend.domain.cmeans.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.cmeans.entity.RecommendationModel;

import java.time.Instant;

public interface RecommendationModelProjection extends IdProjection {

	Integer getClusterCount();

	Double getFuzziness();

	RecommendationModel.Status getStatus();

	Instant getTrainedAt();

}
