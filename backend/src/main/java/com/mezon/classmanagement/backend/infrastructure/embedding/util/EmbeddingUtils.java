package com.mezon.classmanagement.backend.infrastructure.embedding.util;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.message.EmbeddingExceptionMessage;
import com.mezon.classmanagement.backend.domain.recommendation.dto.DistanceFromUserToClusterCenter;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;

@SuppressWarnings(value = {WarningConstant.UNUSED, WarningConstant.SPELL_CHECKING_INSPECTION})
public class EmbeddingUtils {

	public static float[] toFloatArray(double[] vector) {
		float[] result = new float[vector.length];

		for (int index = 0; index < vector.length; index++) {
			result[index] = (float) vector[index];
		}

		return result;
	}

	public static double[] toDoubleArray(float[] vector) {
		double[] result = new double[vector.length];

		for (int index = 0; index < vector.length; index++) {
			result[index] = vector[index];
		}

		return result;
	}

	public static List<double[]> toDoubleList(List<float[]> embeddings) {
		List<double[]> result = new ArrayList<>(embeddings.size());

		for (float[] embedding : embeddings) {
			result.add(toDoubleArray(embedding));
		}

		return result;
	}

	public static float cosinePercent(float cosine) {
		return cosine * 100.0f;
	}

	public static float cosinePercent(
			float[] firstVector,
			float[] secondVector
	) {
		return cosine(firstVector, secondVector) * 100.0f;
	}

	public static float cosineDistance(float cosine) {
		return 1.0f - cosine;
	}

	public static float cosineDistance(
			float[] firstVector,
			float[] secondVector
	) {
		return 1.0f - cosine(firstVector, secondVector);
	}

	public static float cosinePercentWithRound(float cosine) {
		float percent = cosine * 100.0f;
		return Math.round(percent * 100.0f) / 100.0f;
	}

	public static float cosinePercentWithRound(
			float[] firstVector,
			float[] secondVector
	) {
		float percent = cosine(firstVector, secondVector) * 100.0f;
		return Math.round(percent * 100.0f) / 100.0f;
	}

	public record parallel_com(
			double dotProduct,
			double normA,
			double normB
	) {
		// từ từ
	}

	@FunctionalInterface
	public interface FloatBinaryOperator {
		float applyAsFloat(
				float a,
				float b
		);
	}

	public static parallel_com parallel(
			float[] firstVector,
			float[] secondVector
	) {
		ensureLength(firstVector, secondVector);

		final double[] dotProduct = new double[1];
		final double[] firstNorm = new double[1];
		final double[] secondNorm = new double[2];

		IntStream
				.range(0, firstVector.length)
				.parallel()
				.forEach(index -> {
					double firstValue = firstVector[index];
					double secondValue = secondVector[index];

					dotProduct[0] += firstValue * secondValue;
					firstNorm[0] += firstValue * firstValue;
					secondNorm[0] += secondValue * secondValue;
				});

		return new parallel_com(dotProduct[0], firstNorm[0], secondNorm[0]);
	}

	private static double simi(parallel_com parallelCom) {
		return parallelCom.dotProduct() / (Math.sqrt(parallelCom.normA()) * Math.sqrt(parallelCom.normB()));
	}

	public static float cosine(
			float[] firstVector,
			float[] secondVector
	) {
		ensureLength(firstVector, secondVector);

		parallel_com parallelCom = parallel(firstVector, secondVector);

		if (parallelCom.normA() == 0.0 || parallelCom.normB() == 0.0) {
			return 0.0f;
		}

		double similarity = simi(parallelCom);

		return (float) Math.clamp(similarity, -1.0, 1.0);
	}

	private static void ensureLength(
			float[] vectorA,
			float[] vectorB
	) {
		if (vectorA.length != vectorB.length) {
			throw new RuntimeException(EmbeddingExceptionMessage.VECTOR_LENGTH_MISMATCH);
		}
	}

	/**
	 * Tính vector embedding của tài liệu từ danh sách embedding của các chunk có trọng số.
	 * @param embeddingList Danh sách các vector embedding (e_1, ..., e_n)
	 * @param weights Danh sách trọng số tương ứng (w_1, ..., w_n)
	 * @param applyL2Norm True nếu muốn chuẩn hóa L2 (normalize) kết quả
	 * @return Vector đại diện cho tài liệu (x_d)
	 */
	// x_d = normalize( sum(w_j * e_j) / sum(w_j) )
	public static float[] computeDocumentEmbedding(
			List<float[]> embeddingList,
			List<Double> weights,
			boolean applyL2Norm
	) {
		if (embeddingList == null || embeddingList.isEmpty()) {
			throw new IllegalArgumentException(EmbeddingExceptionMessage.EMPTY_CHUNK_EMBEDDINGS);
		}
		if (weights == null || embeddingList.size() != weights.size()) {
			throw new IllegalArgumentException(EmbeddingExceptionMessage.WEIGHT_COUNT_MISMATCH);
		}

		int embeddingCount = embeddingList.size();
		int dimension = embeddingList.get(0).length;
		double[] weightedSum = new double[dimension];
		double totalWeight = 0.0;

		for (int innerIndex = 0; innerIndex < embeddingCount; innerIndex++) {
			float[] chunkEmbedding = embeddingList.get(innerIndex);
			if (chunkEmbedding.length != dimension) {
				throw new IllegalArgumentException(EmbeddingExceptionMessage.INCONSISTENT_DIMENSIONS);
			}
			double chunkWeight = weights.get(innerIndex);
			totalWeight += chunkWeight;

			for (int index = 0; index < dimension; index++) {
				weightedSum[index] += chunkWeight * chunkEmbedding[index];
			}
		}

		if (totalWeight == 0.0) {
			throw new ArithmeticException(EmbeddingExceptionMessage.ZERO_TOTAL_WEIGHT);
		}

		// 2. Chia cho tổng trọng số để lấy vector trung bình
		float[] meanVector = new float[dimension];
		for (int index = 0; index < dimension; index++) {
			meanVector[index] = (float) (weightedSum[index] / totalWeight);
		}

		// 3. Chuẩn hóa L2 (nếu áp dụng)
		return applyL2Norm ? normalizeL2(meanVector) : meanVector;
	}

	/**
	 * Phiên bản rút gọn khi mọi chunk có trọng số bằng nhau (w_j = 1).
	 */
	public static float[] computeDocumentEmbeddingEqualWeights(
			List<float[]> chunkEmbeddings,
			boolean applyL2Norm) {

		List<Double> equalWeights = chunkEmbeddings.stream()
				.map(chunk -> 1.0)
				.toList();
		return computeDocumentEmbedding(chunkEmbeddings, equalWeights, applyL2Norm);
	}

	/**
	 * Hàm chuẩn hóa L2 đưa vector về độ dài chuẩn (norm = 1).
	 */
	public static float[] normalizeL2(float[] vector) {
		double sumSquares = 0.0;
		for (float v : vector) {
			double value = v;
			sumSquares += value * value;
		}

		double norm = Math.sqrt(sumSquares);
		if (norm == 0.0) {
			return vector;
		}

		float[] normalized = new float[vector.length];
		for (int index = 0; index < vector.length; index++) {
			double vector_i = vector[index];
			normalized[index] = (float) (vector_i / norm);
		}

		return normalized;
	}

	/**
	 * Tính trung bình có trọng số các chunk và chuẩn hóa L2:
	 * x_d = normalize( sum(w_j * e_j) / sum(w_j) )
	 */
	public static double[] computeWeightedNormalizedDocumentVector(
			List<double[]> chunkEmbeddings, List<Double> weights) {
		if (chunkEmbeddings == null || chunkEmbeddings.isEmpty()) {
			throw new IllegalArgumentException(EmbeddingExceptionMessage.MISSING_CHUNK_EMBEDDING);
		}
		int dimension = chunkEmbeddings.get(0).length;
		double[] sumVector = new double[dimension];
		double totalWeight = 0.0;

		for (int innerIndex = 0; innerIndex < chunkEmbeddings.size(); innerIndex++) {
			double[] chunkEmbedding = chunkEmbeddings.get(innerIndex);
			if (chunkEmbedding.length != dimension) {
				throw new IllegalArgumentException(EmbeddingExceptionMessage.DIFFERENT_DIMENSIONS);
			}
			// Nếu không truyền trọng số, mặc định trọng số bằng nhau = 1.0
			double chunkWeight = (weights != null && innerIndex < weights.size()) ? weights.get(innerIndex) : 1.0;
			totalWeight += chunkWeight;
			for (int dimensionIndex = 0; dimensionIndex < dimension; dimensionIndex++) {
				sumVector[dimensionIndex] += chunkWeight * chunkEmbedding[dimensionIndex];
			}
		}

		if (totalWeight > 0) {
			for (int dimensionIndex = 0; dimensionIndex < dimension; dimensionIndex++) {
				sumVector[dimensionIndex] /= totalWeight;
			}
		}

		return normalizeL2(sumVector);
	}

	/**
	 * Chuẩn hóa L2 đưa vector về độ dài chuẩn
	 */
	public static double[] normalizeL2(double[] vector) {
		double norm = 0.0;
		for (double value : vector) {
			norm += value * value;
		}
		norm = Math.sqrt(norm);
		return (norm > 1e-12) ? divide(vector, norm) : new double[vector.length];
	}

	public static double[] multiply(
			float[] vector,
			double value
	) {
		double[] result = new double[vector.length];

		for (int index = 0; index < vector.length; index++) {
			result[index] = ((double) vector[index]) * value;
		}

		return result;
	}

	public static double[] multiply(
			double[] vector,
			double value
	) {
		double[] result = new double[vector.length];

		for (int index = 0; index < vector.length; index++) {
			result[index] = vector[index] * value;
		}

		return result;
	}

	public static double[] divide(
			double[] vector,
			double value
	) {
		double[] result = new double[vector.length];

		for (int index = 0; index < vector.length; index++) {
			result[index] = vector[index] / value;
		}

		return result;
	}

	// ||x_i - v_k||
	public static double euclideanDistance(double[] firstVector, double[] secondVector) {
		double sum = 0.0;
		for (int index = 0; index < firstVector.length; index++) {
			double diff = firstVector[index] - secondVector[index];
			sum += diff * diff;
		}

		return Math.sqrt(sum);
	}

	/**
	 * d(a, b) = sqrt(sigma(1, n) * pow(a_i - b_i))
	 * @param a vector a
	 * @param b vector b
	 */
	public static float euclideanDistance(float[] a, float[] b) {
		if (a.length != b.length) {
			throw new IllegalArgumentException(EmbeddingExceptionMessage.VECTOR_DIMENSION_MISMATCH);
		}

		double sum = 0.0;

		for (int index = 0; index < a.length; index++) {
			double diff = ((double) a[index]) - ((double) b[index]);
			sum += diff * diff;
		}

		return (float) Math.sqrt(sum);
	}

	/**
	 *
	 * @param distances
	 * @param k
	 * @param m
	 * @return
	 */
	public static float membership(List<DistanceFromUserToClusterCenter> distances, int k, double m) {
		float clusterDistance = -1.0f;
		boolean foundK = false;

		// Bước 1: Tìm d_k và kiểm tra trường hợp đặc biệt (distance == 0)
		for (DistanceFromUserToClusterCenter distanceFromUserToClusterCenter : distances) {
			if (distanceFromUserToClusterCenter.clusterIndex() == k) {
				clusterDistance = distanceFromUserToClusterCenter.distance();
				foundK = true;
			}

			// Nếu có bất kỳ cụm nào có khoảng cách = 0
			if (distanceFromUserToClusterCenter.distance() == 0.0f) {
				return distanceFromUserToClusterCenter.clusterIndex() == k ? 1.0f : 0.0f;
			}
		}

		if (!foundK) {
			throw new IllegalArgumentException(EmbeddingExceptionMessage.CLUSTER_NOT_FOUND.formatted(k));
		}

		// Bước 2: Tính tổng sum khi tất cả khoảng cách đều > 0
		double sum = 0.0;
		for (DistanceFromUserToClusterCenter distanceFromUserToClusterCenter : distances) {
			double ratio = (double) clusterDistance / (double) distanceFromUserToClusterCenter.distance();
			sum += Math.pow(ratio, 2.0 / (m - 1.0));
		}

		return (float) (1.0 / sum);
	}

}