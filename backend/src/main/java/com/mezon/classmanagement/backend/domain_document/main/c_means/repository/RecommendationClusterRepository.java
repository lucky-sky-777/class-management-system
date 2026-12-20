package com.mezon.classmanagement.backend.domain_document.main.c_means.repository;

import com.mezon.classmanagement.backend.domain_document.main.c_means.entity.RecommendationCluster;
import com.mezon.classmanagement.backend.domain_document.main.c_means.projection.RecommendationClusterBaseProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RecommendationClusterRepository
		extends JpaRepository<RecommendationCluster, Long> {

	@Query("""
	SELECT
		rc.id AS id,
		rc.model.id AS modelId,
		rc.clusterIndex AS clusterIndex
	FROM RecommendationCluster rc
	""")
	List<RecommendationClusterBaseProjection> findAllProjected();

	@Query("""
	SELECT
		rc.id AS id,
		rc.model.id AS modelId,
		rc.clusterIndex AS clusterIndex
	FROM RecommendationCluster rc
	WHERE rc.model.id = :modelId
	ORDER BY rc.clusterIndex ASC
	""")
	List<RecommendationClusterBaseProjection> findAllByModel_IdOrderByClusterIndexAsc(@Param("modelId") Long modelId);

	@Query("""
	SELECT
		rc.id AS id,
		rc.model.id AS modelId,
		rc.clusterIndex AS clusterIndex
	FROM RecommendationCluster rc
	WHERE rc.model.id = :modelId AND rc.clusterIndex = :clusterIndex
	ORDER BY rc.clusterIndex ASC
	""")
	Optional<RecommendationClusterBaseProjection> findByModel_IdAndClusterIndexOrderByClusterIndexAsc(
			@Param("modelId") Long modelId,
			@Param("clusterIndex") Integer clusterIndex
	);

}
