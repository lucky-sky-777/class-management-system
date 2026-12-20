package com.mezon.classmanagement.backend.domain.recommendation.dto;

import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;

public record DistanceFromUserToClusterCenter(
		Vector1536 userEmbedding,
		Integer clusterIndex,
		Float distance
) {}