package com.mezon.classmanagement.backend.domain.recommendation.evaluator;

import com.mezon.classmanagement.backend.common.exception.message.EmbeddingExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.RecommendationExceptionMessage;
import com.mezon.classmanagement.backend.domain.cmeans.projection.DocumentClusterMembershipProjection;
import com.mezon.classmanagement.backend.domain.cmeans.projection.RecommendationModelProjection;
import com.mezon.classmanagement.backend.domain.cmeans.service.DocumentClusterMembershipService;
import com.mezon.classmanagement.backend.domain.cmeans.service.RecommendationModelService;
import com.mezon.classmanagement.backend.domain.recommendation.calculator.dto.ClusterPreference;
import com.mezon.classmanagement.backend.infrastructure.user_vector.UserVectorService;

import java.util.List;
import java.util.Optional;

public class EvaluatorService {

	RecommendationModelService recommendationModelService;
	UserVectorService userVectorService;
	DocumentClusterMembershipService documentClusterMembershipService;

	public double evaluate(
			Long documentId,
			Long userId
	) {
		RecommendationModelProjection recommendationModelProjection = recommendationModelService
				.findLatestReadyModelOrThrow();

		Optional<List<ClusterPreference>> o1 = userVectorService.getPreferencePerCluster(
				userId,
				recommendationModelProjection.getId()
		);

		Optional<List<DocumentClusterMembershipProjection>> o2 = getDocumentPreferencePerCluster(
				documentId,
				recommendationModelProjection.getId()
		);

		if (o1.isPresent() && o2.isPresent()) {
			return calculateClusterSimilarity(o1.get(), o2.get());
		}

		return 0.0d;
	}

	private Optional<List<DocumentClusterMembershipProjection>> getDocumentPreferencePerCluster(
			Long documentId,
			Long latestModelId
	) {
		List<DocumentClusterMembershipProjection> r = documentClusterMembershipService
				.getMembershipOfDocumentWithEachCluster(latestModelId, documentId);

		if (r.isEmpty()) {
			return Optional.empty();
		} else {
			return Optional.of(r);
		}
	}

	private double calculateClusterSimilarity(
			List<ClusterPreference> userClusterPreferences,
			List<DocumentClusterMembershipProjection> documentClusterMemberships
	) {
		if (userClusterPreferences == null || documentClusterMemberships == null) {
			throw new IllegalArgumentException(RecommendationExceptionMessage.NULL_VECTORS);
		}

		if (userClusterPreferences.size() != documentClusterMemberships.size()) {
			throw new IllegalArgumentException(EmbeddingExceptionMessage.VECTOR_DIMENSION_MISMATCH);
		}

		double similarity = 0.0;

		for (int index = 0; index < userClusterPreferences.size(); index++) {
			similarity += userClusterPreferences.get(index).preference() * documentClusterMemberships.get(index).getMembership();
		}

		return similarity;
	}

}