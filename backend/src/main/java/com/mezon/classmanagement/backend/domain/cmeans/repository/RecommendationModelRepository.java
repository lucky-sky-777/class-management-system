package com.mezon.classmanagement.backend.domain.cmeans.repository;

import com.mezon.classmanagement.backend.domain.cmeans.entity.RecommendationModel;
import com.mezon.classmanagement.backend.domain.cmeans.projection.RecommendationModelProjection;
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
