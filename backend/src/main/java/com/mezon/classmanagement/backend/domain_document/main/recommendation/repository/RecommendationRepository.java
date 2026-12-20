package com.mezon.classmanagement.backend.domain_document.main.recommendation.repository;

import com.mezon.classmanagement.backend.domain_document.main.c_means.projection.DocumentClusterMembershipProjection;
import com.mezon.classmanagement.backend.domain_document.main.document.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecommendationRepository extends JpaRepository<Document, Long> {

	@Query(value = """
	SELECT
		dcm.document_id AS "documentId",
		rc.cluster_index AS "clusterIndex",
		dcm.membership AS "membership"
	FROM document_cluster_memberships dcm
	JOIN recommendation_clusters rc
		ON dcm.cluster_id = rc.id AND rc.model_id = :latestModelId
	WHERE dcm.document_id = :documentId
	ORDER BY rc.cluster_index ASC
	""", nativeQuery = true)
	List<DocumentClusterMembershipProjection> getDocumentClusterMembership(
			@Param("latestModelId") Long latestModelId,
			@Param("documentId") Long documentId
	);

}
