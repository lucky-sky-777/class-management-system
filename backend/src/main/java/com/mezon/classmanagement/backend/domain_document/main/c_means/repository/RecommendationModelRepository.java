package com.mezon.classmanagement.backend.domain_document.main.c_means.repository;

import com.mezon.classmanagement.backend.domain_document.main.c_means.entity.RecommendationModel;
import com.mezon.classmanagement.backend.domain_document.main.c_means.projection.RecommendationModelProjection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RecommendationModelRepository
		extends JpaRepository<RecommendationModel, Long> {

	Optional<RecommendationModelProjection>
	findTopByStatusAndTrainedAtIsNotNullOrderByTrainedAtDesc(
			RecommendationModel.Status status
	);

	Optional<RecommendationModelProjection> findTopByOrderByTrainedAtDesc();

	default Optional<RecommendationModelProjection> findLatestReadyModel() {
		return findTopByStatusAndTrainedAtIsNotNullOrderByTrainedAtDesc(
				RecommendationModel.Status.READY
		);
	}
}
