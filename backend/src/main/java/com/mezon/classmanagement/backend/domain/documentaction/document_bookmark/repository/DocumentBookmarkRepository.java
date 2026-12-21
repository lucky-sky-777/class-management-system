package com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.repository;

import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.entity.DocumentBookmark;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionProjection;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionWithEmbeddingProjection;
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
		d.id AS id,
		d.title AS title,
		d.description AS description,
		d.fileName AS fileName,
		(SELECT COUNT(dv.id) FROM DocumentView dv WHERE dv.document.id = d.id) AS viewCount,
		(SELECT COUNT(dl.id) FROM DocumentDownload dl WHERE dl.document.id = d.id) AS downloadCount,
		(SELECT COUNT(db2.id) FROM DocumentBookmark db2 WHERE db2.document.id = d.id) AS bookmarkCount,
		true AS isBookmarked,
		d.creator.id AS creatorUserId,
		d.creator.displayName AS creatorDisplayName,
		d.creator.avatarUrl AS creatorAvatarUrl,
		d.createdAt AS createdAt,
		d.status AS status
	FROM DocumentBookmark db
	JOIN db.document d
	WHERE db.creator.id = :creatorUserId
		AND EXISTS (
			SELECT dd.id
			FROM DirectoryDocument dd
			JOIN dd.directory dir
			WHERE dd.document.id = d.id
				AND (
					dir.clazz.privacy = 'PUBLIC'
					OR EXISTS (
						SELECT cu.id
						FROM ClassUser cu
						WHERE cu.clazz.id = dir.clazz.id
							AND cu.user.id = :creatorUserId
					)
				)
		)
	ORDER BY db.createdAt DESC
	""")
	List<DocumentDetailProjection> findBookmarkedDocumentsByCreatorIdOrderByCreatedAtDesc(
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
