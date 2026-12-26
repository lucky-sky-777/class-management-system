package com.mezon.classmanagement.backend.domain.documentaction.document_download.repository;

import com.mezon.classmanagement.backend.domain.documentaction.document_download.entity.DocumentDownload;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionProjection;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionWithEmbeddingProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DocumentDownloadRepository extends JpaRepository<DocumentDownload, Long> {

	Optional<DocumentDownload> findByDocument_IdAndCreator_Id(Long documentId, Long creatorUserId);

	@Query("""
	SELECT
		dd.document.id AS documentId,
		dd.creator.id AS creatorUserId,
		dd.createdAt AS createdAt
	FROM DocumentDownload dd
	WHERE dd.creator.id = :creatorUserId
		AND dd.document.status = 'UPLOADED' AND dd.document.scanStatus = 'PASSED' AND dd.document.moderationStatus = 'PASSED'
		AND EXISTS (
			SELECT link.id FROM DirectoryDocument link
			WHERE link.document.id = dd.document.id
				AND (link.directory.clazz.privacy = 'PUBLIC' OR EXISTS (
					SELECT cu.id FROM ClassUser cu
					WHERE cu.clazz.id = link.directory.clazz.id AND cu.user.id = :creatorUserId
				))
		)
	ORDER BY dd.createdAt DESC
	""")
	List<DocumentActionProjection> findAllByCreator_IdOrderByCreatedAtDesc(@Param("creatorUserId") Long creatorUserId);

	@Query("""
	SELECT
		dd.document.id AS documentId,
		dd.creator.id AS creatorUserId,
		dd.createdAt AS createdAt,
		dd.document.embedding AS documentEmbedding
	FROM DocumentDownload dd
	WHERE dd.creator.id = :creatorUserId AND dd.document.aiStatus = 'INDEXED'
		AND dd.document.status = 'UPLOADED' AND dd.document.scanStatus = 'PASSED' AND dd.document.moderationStatus = 'PASSED'
		AND EXISTS (
			SELECT link.id FROM DirectoryDocument link
			WHERE link.document.id = dd.document.id AND link.directory.clazz.externalAiEnabled = true
				AND (link.directory.clazz.privacy = 'PUBLIC' OR EXISTS (
					SELECT cu.id FROM ClassUser cu
					WHERE cu.clazz.id = link.directory.clazz.id AND cu.user.id = :creatorUserId
				))
		)
	ORDER BY dd.createdAt DESC
	""")
	List<DocumentActionWithEmbeddingProjection> findAllWithEmbeddingByCreator_IdOrderByCreatedAtDesc(
			@Param("creatorUserId") Long creatorUserId
	);

	@Query("""
    SELECT
        d.document.id AS documentId,
        d.creator.id AS creatorUserId,
        d.createdAt AS createdAt
    FROM DocumentDownload d
    WHERE d.document.id = :documentId
		AND d.document.status = 'UPLOADED' AND d.document.scanStatus = 'PASSED' AND d.document.moderationStatus = 'PASSED'
        AND EXISTS (
            SELECT dd.id
            FROM DirectoryDocument dd
            JOIN dd.directory directory
            WHERE dd.document.id = d.document.id
                AND directory.clazz.privacy = 'PUBLIC'
        )
    """)
	List<DocumentActionProjection> findAllByDocument_IdAndClassIsPublic(
			@Param("documentId") Long documentId
	);

}
