package com.mezon.classmanagement.backend.domain.cmeans.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.infrastructure.embedding.util.EmbeddingUtils;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import com.mezon.classmanagement.backend.domain.cmeans.entity.RecommendationCluster;
import com.mezon.classmanagement.backend.domain.cmeans.entity.RecommendationModel;
import com.mezon.classmanagement.backend.domain.cmeans.projection.RecommendationClusterBaseProjection;
import com.mezon.classmanagement.backend.domain.cmeans.repository.RecommendationClusterRepository;
import com.mezon.classmanagement.backend.domain.cmeans.util.CMeansUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class RecommendationClusterService {

	RecommendationClusterRepository recommendationClusterRepository;

	@Transactional
	public List<RecommendationCluster> createList(
			int clusterCount,
			List<double[]> centerList,
			RecommendationModel recommendationModel
	) {
		List<RecommendationCluster> clusterList =
				new ArrayList<>(clusterCount);

		for (int clusterIndex = 0; clusterIndex < clusterCount; clusterIndex++) {

			double[] center = centerList.get(clusterIndex);

			CMeansUtils.validateCenter(center, clusterIndex);

			RecommendationCluster recommendationCluster =
					RecommendationCluster.builder()
							.model(recommendationModel)
							.clusterIndex(clusterIndex)
							.centerEmbedding(
									new Vector1536(EmbeddingUtils.toFloatArray(center))
							)
							.build();

			clusterList.add(recommendationCluster);
		}

		List<RecommendationCluster> savedClusters =
				recommendationClusterRepository.saveAllAndFlush(clusterList);

		return savedClusters;
	}

	@Transactional(readOnly = true)
	public List<RecommendationClusterBaseProjection> getList() {
		return recommendationClusterRepository.findAllProjected();
	}

	@Transactional(readOnly = true)
	public List<RecommendationClusterBaseProjection> findAllByRecommendationModelId(
			Long recommendationModelId
	) {
		return recommendationClusterRepository
				.findAllByModel_IdOrderByClusterIndexAsc(recommendationModelId);
	}

	@Transactional(readOnly = true)
	public RecommendationClusterBaseProjection findByRecommendationModelIdAndClusterIndexOrThrow(
			Long recommendationModelId,
			Integer clusterIndex
	) {
		return recommendationClusterRepository
				.findByModel_IdAndClusterIndexOrderByClusterIndexAsc(
						recommendationModelId,
						clusterIndex
				)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS)
				);
	}

}