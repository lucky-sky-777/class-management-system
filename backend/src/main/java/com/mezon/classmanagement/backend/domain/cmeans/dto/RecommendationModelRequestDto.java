package com.mezon.classmanagement.backend.domain.cmeans.dto;

import com.mezon.classmanagement.backend.domain.cmeans.entity.RecommendationModel;

public record RecommendationModelRequestDto(
		int clusterCount,
		RecommendationModel.Status status
) {
}