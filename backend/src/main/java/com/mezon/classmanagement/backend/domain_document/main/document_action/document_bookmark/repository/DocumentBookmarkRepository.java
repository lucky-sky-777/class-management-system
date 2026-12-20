package com.mezon.classmanagement.backend.domain_document.main.document_action.document_bookmark.repository;

import com.mezon.classmanagement.backend.domain_document.main.document_action.document_bookmark.entity.DocumentBookmark;
import com.mezon.classmanagement.backend.domain_document.main.document_action.projection.DocumentActionProjection;
import com.mezon.classmanagement.backend.domain_document.main.document_action.projection.DocumentActionWithEmbeddingProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DocumentBookmarkRepository extends JpaRepository<DocumentBookmark, Long> {

	Optional<DocumentBookmark> findByDocument_IdAndCreator_Id(Long documentId, Long creatorUserId);

	@Query("""
	SELECT
		db.document.id AS documentId,
		db.creator.id AS creatorUserId,
		db.createdAt AS createdAt
	FROM DocumentBookmark db
	WHERE db.creator.id = :creatorUserId
	ORDER BY db.createdAt DESC
	""")
	List<DocumentActionProjection> findAllByCreator_IdOrderByCreatedAtDesc(@Param("creatorUserId") Long creatorUserId);

	@Query("""
	SELECT
		db.document.id AS documentId,
		db.creator.id AS creatorUserId,
		db.createdAt AS createdAt,
		db.document.embedding AS documentEmbedding
	FROM DocumentBookmark db
	WHERE db.creator.id = :creatorUserId
	ORDER BY db.createdAt DESC
	""")
	List<DocumentActionWithEmbeddingProjection> findAllWithEmbeddingByCreator_IdOrderByCreatedAtDesc(
			@Param("creatorUserId") Long creatorUserId
	);

	@Query("""
    SELECT
        db.document.id AS documentId,
        db.creator.id AS creatorUserId,
        db.createdAt AS createdAt
    FROM DocumentBookmark db
    WHERE db.document.id = :documentId
        AND EXISTS (
            SELECT dd.id
            FROM DirectoryDocument dd
            JOIN dd.directory directory
            WHERE dd.document.id = db.document.id
                AND directory.clazz.privacy = 'PUBLIC'
        )
    """)
	List<DocumentActionProjection> findAllByDocument_IdAndClassIsPublic(
			@Param("documentId") Long documentId
	);

}
