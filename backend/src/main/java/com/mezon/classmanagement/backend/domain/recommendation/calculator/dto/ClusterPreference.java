package com.mezon.classmanagement.backend.domain.recommendation.calculator.dto;

public record ClusterPreference(
		Integer clusterIndex,
		double preference
) {
}