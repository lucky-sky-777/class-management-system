package com.mezon.classmanagement.backend.domain_document.main.document_action.document_view.repository;

import com.mezon.classmanagement.backend.domain_document.main.document_action.document_view.entity.DocumentView;
import com.mezon.classmanagement.backend.domain_document.main.document_action.projection.DocumentActionProjection;
import com.mezon.classmanagement.backend.domain_document.main.document_action.projection.DocumentActionWithEmbeddingProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DocumentViewRepository extends JpaRepository<DocumentView, Long> {

	Optional<DocumentView> findByDocument_IdAndCreator_Id(Long documentId, Long creatorUserId);

	@Query("""
	SELECT
		dv.document.id AS documentId,
		dv.creator.id AS creatorUserId,
		dv.createdAt AS createdAt
	FROM DocumentView dv
	WHERE dv.creator.id = :creatorUserId
	ORDER BY dv.createdAt DESC
	""")
	List<DocumentActionProjection> findAllByCreator_IdOrderByCreatedAtDesc(@Param("creatorUserId") Long creatorUserId);

	@Query("""
	SELECT
		dv.document.id AS documentId,
		dv.creator.id AS creatorUserId,
		dv.createdAt AS createdAt,
		dv.document.embedding AS documentEmbedding
	FROM DocumentView dv
	WHERE dv.creator.id = :creatorUserId
	ORDER BY dv.createdAt DESC
	""")
	List<DocumentActionWithEmbeddingProjection> findAllWithEmbeddingByCreator_IdOrderByCreatedAtDesc(
			@Param("creatorUserId") Long creatorUserId
	);

	@Query("""
    SELECT
        dv.document.id AS documentId,
        dv.creator.id AS creatorUserId,
        dv.createdAt AS createdAt
    FROM DocumentView dv
    WHERE dv.document.id = :documentId
        AND EXISTS (
            SELECT dd.id
            FROM DirectoryDocument dd
            JOIN dd.directory directory
            WHERE dd.document.id = dv.document.id
                AND directory.clazz.privacy = 'PUBLIC'
        )
    """)
	List<DocumentActionProjection> findAllByDocument_IdAndClassIsPublic(
			@Param("documentId") Long documentId
	);

}
