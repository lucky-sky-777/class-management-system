package com.mezon.classmanagement.backend.domain.cmeans.dto;

import java.util.List;

public record FcmTrainingResult(
		List<double[]> centerList,
		double[][] membershipMatrix,
		int[] dominantCluster
) {
}