package com.mezon.classmanagement.backend.domain.documentaction.document_view.repository;

import com.mezon.classmanagement.backend.domain.documentaction.document_view.entity.DocumentView;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.projection.RecentViewedDocumentProjection;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionProjection;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionWithEmbeddingProjection;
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
		AND EXISTS (
			SELECT link.id FROM DirectoryDocument link
			WHERE link.document.id = dv.document.id
				AND (link.directory.clazz.privacy = 'PUBLIC' OR EXISTS (
					SELECT cu.id FROM ClassUser cu
					WHERE cu.clazz.id = link.directory.clazz.id AND cu.user.id = :creatorUserId
				))
		)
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
		AND dv.document.status = com.mezon.classmanagement.backend.domain.document.entity.Document.Status.UPLOADED
		AND dv.document.embeddingStatus = com.mezon.classmanagement.backend.domain.document.entity.Document.EmbeddingStatus.READY
		AND EXISTS (
			SELECT link.id FROM DirectoryDocument link
			WHERE link.document.id = dv.document.id
				AND (link.directory.clazz.privacy = 'PUBLIC' OR EXISTS (
					SELECT cu.id FROM ClassUser cu
					WHERE cu.clazz.id = link.directory.clazz.id AND cu.user.id = :creatorUserId
				))
		)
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

	@Query(value = """
	SELECT
		t.id AS "id",
		t.title AS "title",
		t.file_name AS "fileName",
		t.file_extension AS "fileExtension",
		t.creator_user_id AS "creatorUserId",
		t.creator_display_name AS "creatorDisplayName",
		t.creator_avatar_url AS "creatorAvatarUrl",
		t.class_id AS "classId",
		t.class_name AS "className",
		t.created_at AS "createdAt",
		t.viewed_at AS "viewedAt",
		t.status AS "status",
		t.embedding_status AS "embeddingStatus"
	FROM (
		SELECT DISTINCT ON (dv.document_id)
			d.id,
			d.title,
			d.file_name,
			d.file_extension,
			u.id AS creator_user_id,
			u.display_name AS creator_display_name,
			u.avatar_url AS creator_avatar_url,
			c.id AS class_id,
			c.name AS class_name,
			d.created_at,
			dv.created_at AS viewed_at,
			dv.id AS view_id,
			d.status,
			d.embedding_status
		FROM document_views dv
		JOIN documents d ON d.id = dv.document_id
		JOIN users u ON u.id = d.creator_user_id
		JOIN directory_documents dd ON dd.document_id = d.id
		JOIN directories dir ON dir.id = dd.directory_id
		JOIN classes c ON c.id = dir.class_id
		WHERE dv.creator_user_id = :creatorUserId
			AND d.status = 'UPLOADED'
			AND (
				c.privacy = 'PUBLIC'
				OR EXISTS (
					SELECT 1
					FROM class_users cu
					WHERE cu.class_id = c.id
						AND cu.user_id = :creatorUserId
				)
			)
		ORDER BY dv.document_id, dv.created_at DESC, dv.id DESC
	) t
	ORDER BY t.viewed_at DESC, t.view_id DESC
	LIMIT :limit
	""", nativeQuery = true)
	List<RecentViewedDocumentProjection> findRecentDocumentsByCreatorId(
			@Param("creatorUserId") Long creatorUserId,
			@Param("limit") int limit
	);

}
