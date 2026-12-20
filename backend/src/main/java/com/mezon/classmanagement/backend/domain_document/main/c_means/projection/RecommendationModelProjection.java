package com.mezon.classmanagement.backend.domain_document.main.c_means.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain_document.main.c_means.entity.RecommendationModel;

import java.time.Instant;

public interface RecommendationModelProjection extends IdProjection {

	Integer getClusterCount();

	Double getFuzziness();

	RecommendationModel.Status getStatus();

	Instant getTrainedAt();

}
