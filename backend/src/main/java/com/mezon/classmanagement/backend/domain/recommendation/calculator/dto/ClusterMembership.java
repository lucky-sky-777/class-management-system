package com.mezon.classmanagement.backend.domain.recommendation.calculator.dto;

public record ClusterMembership(
		Integer clusterIndex,
		Double membership
) {
}