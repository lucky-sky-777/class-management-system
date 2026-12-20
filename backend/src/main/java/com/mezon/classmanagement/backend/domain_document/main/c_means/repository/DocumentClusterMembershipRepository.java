package com.mezon.classmanagement.backend.domain_document.main.c_means.repository;

import com.mezon.classmanagement.backend.domain_document.main.c_means.entity.DocumentClusterMembership;
import com.mezon.classmanagement.backend.domain_document.main.c_means.projection.DocumentClusterMembershipDetailProjection;
import com.mezon.classmanagement.backend.domain_document.main.c_means.projection.DocumentClusterMembershipProjection;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DocumentClusterMembershipRepository
		extends JpaRepository<DocumentClusterMembership, Long> {

	@Query("""
	SELECT
		dcm.id AS id,
		dcm.cluster.id AS clusterId,
		dcm.document.id AS documentId,
		dcm.cluster.clusterIndex AS clusterIndex,
		dcm.membership AS membership
	FROM DocumentClusterMembership dcm
	WHERE dcm.cluster.id = :clusterId
	ORDER BY dcm.membership DESC
	""")
	List<DocumentClusterMembershipDetailProjection> findAllByCluster_IdOrderByMembershipDesc(@Param("clusterId") Long clusterId);

	@Query("""
	SELECT
		dcm.id AS id,
		dcm.cluster.id AS clusterId,
		dcm.document.id AS documentId,
		dcm.cluster.clusterIndex AS clusterIndex,
		dcm.membership AS membership
	FROM DocumentClusterMembership dcm
	WHERE dcm.cluster.id = :clusterId
	ORDER BY dcm.membership DESC
	""")
	List<DocumentClusterMembershipDetailProjection> findTopByCluster_IdOrderByMembershipDesc(
			@Param("clusterId") Long clusterId,
			Pageable pageable
	);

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

	@Query("""
    SELECT
        dcm.document.id AS documentId,
        dcm.cluster.clusterIndex AS clusterIndex,
        dcm.membership AS membership
    FROM DocumentClusterMembership dcm
    WHERE dcm.cluster.model.id = :modelId AND dcm.document.id = :documentId
    """)
	List<DocumentClusterMembershipProjection> findAllByModel_IdAndDocument_Id(
			@Param("modelId") Long modelId,
			@Param("documentId") Long documentId
	);

	@Query("""
    SELECT
        dcm.id AS id,
        dcm.cluster.id AS clusterId,
        dcm.document.id AS documentId,
        dcm.cluster.clusterIndex AS clusterIndex,
        dcm.membership AS membership
    FROM DocumentClusterMembership dcm
    JOIN dcm.document document
    WHERE dcm.cluster.id = :clusterId
        AND EXISTS (
            SELECT dd.id
            FROM DirectoryDocument dd
            JOIN dd.directory directory
            WHERE dd.document.id = document.id
                AND directory.clazz.privacy = 'PUBLIC'
        )
    ORDER BY dcm.membership DESC
    """)
	List<DocumentClusterMembershipDetailProjection> findByClusterAndClassNotPrivate(
			@Param("clusterId") Long clusterId,
			Pageable pageable
	);
}
