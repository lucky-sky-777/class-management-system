package com.mezon.classmanagement.backend.domain.cmeans.util;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.message.RecommendationExceptionMessage;
import com.mezon.classmanagement.backend.domain.aimodel.gemini.config.GeminiConfig;
import com.mezon.classmanagement.backend.domain.cmeans.dto.FcmTrainingResult;

import java.util.List;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
public final class CMeansUtils {

	/*
	 * Xie-Beni (XB) Index:
	 *
	 *                  C   N
	 *                  Σ   Σ (u_ij ^ m) * ||x_j - v_i||^2
	 *                 i=1 j=1
	 * XB(C) = ------------------------------------------------
	 *                 N * min ||v_i - v_k||^2
	 *                     i != k
	 *
	 * C     : số cụm đang thử nghiệm
	 * N     : số tài liệu
	 * u_ij  : mức độ thuộc cụm i của tài liệu thứ j
	 * m     : hệ số làm mờ, thường bắt đầu với m = 2
	 * x_j   : vector embedding của tài liệu thứ j
	 * v_i   : tâm cụm thứ i
	 * v_k   : Center of another cluster k (k != i)
	 */
	public static double calculateXieBeniIndex(
			List<double[]> embeddingList,
			double[][] membershipMatrix,
			List<double[]> centerList,
			double fuzziness
	) {
		int documentCount = embeddingList.size(); // Số tài liệu
		int clusterCount = centerList.size();    // Số cụm

		if (documentCount == 0) {
			throw new IllegalArgumentException(RecommendationExceptionMessage.EMPTY_EMBEDDING_LIST);
		}

		if (clusterCount < 2) {
			throw new IllegalArgumentException(
					RecommendationExceptionMessage.INSUFFICIENT_CLUSTERS
			);
		}

		if (fuzziness <= 1.0 || !Double.isFinite(fuzziness)) {
			throw new IllegalArgumentException(RecommendationExceptionMessage.INVALID_FUZZINESS);
		}

		if (membershipMatrix.length != documentCount) {
			throw new IllegalArgumentException(
					RecommendationExceptionMessage.MEMBERSHIP_ROW_MISMATCH
			);
		}

		int dimension = embeddingList.getFirst().length;

		// Kiểm tra kích thước dữ liệu
		validateEmbeddingList(embeddingList, dimension);

		for (double[] center : centerList) {
			if (center == null || center.length != dimension) {
				throw new IllegalArgumentException(
						RecommendationExceptionMessage.INVALID_CENTERS
				);
			}
		}

		for (double[] row : membershipMatrix) {
			if (row == null || row.length != clusterCount) {
				throw new IllegalArgumentException(
						RecommendationExceptionMessage.INCOMPLETE_MEMBERSHIP
				);
			}
		}

		// Tử số: tổng u_ij^m * ||x_j - v_i||^2
		double numerator = 0.0;

		for (int innerIndex = 0; innerIndex < documentCount; innerIndex++) {
			double[] documentVector = embeddingList.get(innerIndex);

			for (int index = 0; index < clusterCount; index++) {
				double membershipValue = membershipMatrix[innerIndex][index];

				if (!Double.isFinite(membershipValue) || membershipValue < 0.0 || membershipValue > 1.0) {
					throw new IllegalArgumentException(
							RecommendationExceptionMessage.MEMBERSHIP_OUT_OF_RANGE
					);
				}

				double distanceSquared = squaredEuclideanDistance(
						documentVector,
						centerList.get(index)
				);

				numerator += Math.pow(membershipValue, fuzziness) * distanceSquared;
			}
		}

		// Tìm khoảng cách bình phương nhỏ nhất giữa hai tâm cụm
		double minCenterDistanceSquared = Double.POSITIVE_INFINITY;

		for (int index = 0; index < clusterCount; index++) {
			for (int clusterIndex = index + 1; clusterIndex < clusterCount; clusterIndex++) {
				double distanceSquared = squaredEuclideanDistance(
						centerList.get(index),
						centerList.get(clusterIndex)
				);

				minCenterDistanceSquared = Math.min(
						minCenterDistanceSquared,
						distanceSquared
				);
			}
		}

		// Hai tâm trùng nhau khiến mẫu số bằng 0
		if (minCenterDistanceSquared == 0.0) {
			return Double.POSITIVE_INFINITY;
		}

		// XB = numerator / (N * khoảng cách tâm nhỏ nhất)
		return numerator / (documentCount * minCenterDistanceSquared);
	}

	private static void validateEmbeddingList(List<double[]> embeddingList, int dimension) {
		for (double[] embedding : embeddingList) {
			if (embedding == null || embedding.length != dimension) {
				throw new IllegalArgumentException(
						RecommendationExceptionMessage.INCONSISTENT_EMBEDDINGS
				);
			}
		}
	}

	private static double squaredEuclideanDistance(
			double[] firstVector,
			double[] secondVector
	) {
		if (firstVector.length != secondVector.length) {
			throw new IllegalArgumentException(
					RecommendationExceptionMessage.DIFFERENT_VECTOR_DIMENSIONS
			);
		}

		double sum = 0.0;

		for (int index = 0; index < firstVector.length; index++) {
			double difference = firstVector[index] - secondVector[index];
			sum += difference * difference;
		}

		return sum;
	}

	public static void validateMembership(double[][] memberships, int clusterCount) {
		for (double[] membership : memberships) {
			if (membership == null || membership.length != clusterCount) {
				throw new IllegalStateException(
						RecommendationExceptionMessage.INVALID_MEMBERSHIP_MATRIX
				);
			}
		}
	}

	public static void validateTrainingResult(FcmTrainingResult fcmTrainingResult, int documentCount) {
		if (fcmTrainingResult.membershipMatrix().length != documentCount || fcmTrainingResult.dominantCluster().length != documentCount || fcmTrainingResult.centerList().isEmpty()) {
			throw new IllegalStateException(
					RecommendationExceptionMessage.INCONSISTENT_TRAINING_RESULT
			);
		}
	}

	public static void validateCenter(double[] center, int clusterIndex) {
		if (center.length != GeminiConfig.Embedding.DIMENSION) {
			throw new IllegalStateException(
					RecommendationExceptionMessage.INCORRECT_CENTER_DIMENSION.formatted(clusterIndex)
			);
		}
	}

}