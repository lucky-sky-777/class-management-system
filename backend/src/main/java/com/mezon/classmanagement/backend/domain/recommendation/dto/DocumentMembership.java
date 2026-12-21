package com.mezon.classmanagement.backend.domain.recommendation.dto;

public record DocumentMembership(
		Long documentId,
		Integer clusterIndex,
		Double membership
) {}