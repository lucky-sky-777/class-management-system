package com.mezon.classmanagement.backend.domain.document.repository;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentBaseProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentCreatorProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentEmbeddingProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentRecommendationProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentStorageProjection;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

@SuppressWarnings("SqlRedundantOrderingDirection")
public interface DocumentRepository extends JpaRepository<Document, Long> {

	@Query("""
		SELECT CASE WHEN COUNT(dd) > 0 THEN true ELSE false END
		FROM DirectoryDocument dd
		WHERE dd.document.id = :documentId AND dd.directory.clazz.id = :classId
		""")
	boolean belongsToClass(@Param("documentId") Long documentId, @Param("classId") Long classId);

	@Query("""
    SELECT CASE WHEN COUNT(dd) > 0 THEN true ELSE false END
    FROM DirectoryDocument dd
    JOIN dd.directory directory
    WHERE dd.document.id = :documentId
        AND directory.clazz.privacy = 'PRIVATE'
    """)
	boolean isPrivate(@Param("documentId") Long documentId);

	@Query("""
    SELECT CASE WHEN COUNT(dd) > 0 THEN true ELSE false END
    FROM DirectoryDocument dd
    JOIN dd.directory directory
    WHERE dd.document.id = :documentId
        AND EXISTS (
            SELECT cu.id
            FROM ClassUser cu
            WHERE cu.clazz.id = directory.clazz.id
                AND cu.user.id = :userId
        )
    """)
	boolean existsInAnyClassJoinedByUser(
			@Param("documentId") Long documentId,
			@Param("userId") Long userId
	);

	@Query("""
    SELECT CASE WHEN COUNT(dd) > 0 THEN true ELSE false END
    FROM DirectoryDocument dd
    JOIN dd.directory directory
    WHERE dd.document.id = :documentId
		AND dd.document.status = 'UPLOADED' AND dd.document.scanStatus = 'PASSED' AND dd.document.moderationStatus = 'PASSED'
		AND (
            directory.clazz.privacy = 'PUBLIC'
            OR EXISTS (
                SELECT cu.id
                FROM ClassUser cu
                WHERE cu.clazz.id = directory.clazz.id
                    AND cu.user.id = :userId
            )
        )
    """)
	boolean isPublicOrInAnyClassJoinedByUser(
			@Param("documentId") Long documentId,
			@Param("userId") Long userId
	);

	@Query("""
    SELECT CASE WHEN COUNT(dd) > 0 THEN true ELSE false END
    FROM DirectoryDocument dd
    JOIN dd.directory directory
    WHERE dd.document.id = :documentId
        AND directory.clazz.privacy = 'PUBLIC'
    """)
	boolean isPublic(@Param("documentId") Long documentId);

	@Query("""
	SELECT
		d.id AS id,
		d.key AS key,
		d.storagePath AS storagePath,
		d.fileName AS fileName,
		d.fileMime AS fileMime, d.fileExtension AS fileExtension
	FROM Document d
	WHERE d.key = :key AND d.status = 'UPLOADED' AND d.scanStatus = 'PASSED' AND d.moderationStatus = 'PASSED'
	""")
	Optional<DocumentStorageProjection> findByKey(@Param("key") String key);

	@Query("""
	SELECT
		d.id AS id,
		d.creator.id AS creatorUserId
	FROM Document d
	WHERE d.id = :documentId
	""")
	Optional<DocumentCreatorProjection> findCreatorById(@Param("documentId") Long documentId);

	@Query("""
	SELECT
		d.id AS id,
		d.key AS key,
		d.storagePath AS storagePath,
		d.fileName AS fileName,
		d.fileMime AS fileMime, d.fileExtension AS fileExtension
	FROM Document d
	WHERE d.id = :documentId AND d.status = 'UPLOADED' AND d.scanStatus = 'PASSED' AND d.moderationStatus = 'PASSED'
	""")
	Optional<DocumentStorageProjection> findStorageById(@Param("documentId") Long documentId);

	@Query("""
	SELECT
		d.id AS id,
		d.embedding AS embedding
	FROM Document d
	WHERE d.status = :status AND d.aiStatus='INDEXED' AND d.embedding is not null
			AND EXISTS (SELECT dd.id FROM DirectoryDocument dd WHERE dd.document.id=d.id AND dd.directory.clazz.externalAiEnabled = true)
	""")
	List<DocumentEmbeddingProjection> findAllByStatus(@Param("status") Document.Status status);

	@Query("""
	SELECT
		d.id AS id,
		d.embedding AS embedding
	FROM Document d
	""")
	List<DocumentEmbeddingProjection> findAllEmbeddings();

	String DETAIL = """
		SELECT d.id AS id, d.title AS title, d.description AS description, d.fileName AS fileName,
			(SELECT COUNT(v.id) FROM DocumentView v WHERE v.document.id = d.id) AS viewCount,
			(SELECT COUNT(dl.id) FROM DocumentDownload dl WHERE dl.document.id = d.id) AS downloadCount,
			(SELECT COUNT(b.id) FROM DocumentBookmark b WHERE b.document.id = d.id) AS bookmarkCount,
			CASE WHEN EXISTS (SELECT b.id FROM DocumentBookmark b
				WHERE b.document.id = d.id AND b.creator.id = :clientUserId) THEN true ELSE false END AS isBookmarked,
			d.creator.id AS creatorUserId, d.creator.displayName AS creatorDisplayName,
			d.creator.avatarUrl AS creatorAvatarUrl, d.createdAt AS createdAt, d.status AS status
		FROM Document d
		""";

	@Query(DETAIL + """
		WHERE d.status = 'UPLOADED' AND d.scanStatus = 'PASSED' AND d.moderationStatus = 'PASSED' AND EXISTS (SELECT link.id FROM DirectoryDocument link WHERE link.document.id=d.id AND
			(link.directory.clazz.privacy='PUBLIC' OR EXISTS (SELECT cu.id FROM ClassUser cu
				WHERE cu.clazz.id=link.directory.clazz.id AND cu.user.id=:clientUserId)))
		AND EXISTS (SELECT dd.id FROM DirectoryDocument dd
			WHERE dd.document.id = d.id AND dd.directory.id = :directoryId)
		ORDER BY d.createdAt DESC, d.id DESC
		""")
	List<DocumentDetailProjection> findByDirectoryId(
			@Param("clientUserId") Long clientUserId,
			@Param("directoryId") Long directoryId
	);

	@Query(DETAIL + """
	WHERE d.id = :documentId AND d.status = 'UPLOADED' AND d.scanStatus = 'PASSED' AND d.moderationStatus = 'PASSED'
		AND EXISTS (SELECT link.id FROM DirectoryDocument link WHERE link.document.id=d.id AND
			(link.directory.clazz.privacy='PUBLIC' OR EXISTS (SELECT cu.id FROM ClassUser cu
				WHERE cu.clazz.id=link.directory.clazz.id AND cu.user.id=:clientUserId)))
	""")
	Optional<DocumentDetailProjection> getById(
			@Param("documentId") Long documentId,
			@Param("clientUserId") Long clientUserId
	);

	@Query(DETAIL + """
		WHERE d.status = 'UPLOADED' AND d.scanStatus = 'PASSED' AND d.moderationStatus = 'PASSED' AND EXISTS (
			SELECT dd.id FROM DirectoryDocument dd WHERE dd.document.id = d.id
			AND dd.directory.clazz.id = :classId
			AND (dd.directory.clazz.privacy = 'PUBLIC' OR EXISTS (
				SELECT cu.id FROM ClassUser cu WHERE cu.clazz.id = :classId AND cu.user.id = :clientUserId
			))
		)
		ORDER BY bookmarkCount DESC, downloadCount DESC, viewCount DESC, d.createdAt DESC, d.id DESC
		""")
	List<DocumentDetailProjection> recommendInClass(
			@Param("clientUserId") Long clientUserId, @Param("classId") Long classId, Pageable pageable
	);

	@Query("""
    SELECT DISTINCT dd.document.id
    FROM DirectoryDocument dd
    JOIN dd.directory directory
    JOIN dd.document document
    WHERE document.creator.id = :creatorUserId
        AND directory.clazz.id = :classId
        AND directory.id = :directoryId
    """)
	List<Long> getDocumentIdListByCreatorAndClassAndDirectory(
			@Param("creatorUserId") Long creatorUserId,
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId
	);

	@Query("""
    SELECT DISTINCT
        document.id AS id,
        document.creator.id AS creatorUserId
    FROM DirectoryDocument dd
    JOIN dd.directory directory
    JOIN dd.document document
    WHERE directory.clazz.id = :classId
        AND directory.id = :directoryId
        AND document.id IN :documentIds
    """)
	List<DocumentCreatorProjection> findCreatorsByClassAndDirectoryAndIdIn(
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId,
			@Param("documentIds") List<Long> documentIds
	);

	@Query("""
	SELECT d.key
	FROM Document d
	WHERE d.id IN :documentIdList
	""")
	List<String> getDocumentKeyListByDocumentIdList(
			@Param("documentIdList") List<Long> documentIdList
	);

	@Query("""
	SELECT
		document.id AS id,
		document.title AS title,
		document.description AS description,
		document.fileName AS fileName,
		document.createdAt AS createdAt,
		document.status AS status
	FROM DirectoryDocument dd
	JOIN dd.directory directory
	JOIN dd.document document
	WHERE document.id IN :documentIdList
        AND document.status = 'UPLOADED' AND document.scanStatus = 'PASSED' AND document.moderationStatus = 'PASSED'
		AND directory.clazz.privacy <> 'PRIVATE'
	""")
	List<DocumentBaseProjection> findAllByIdInAndClassNotPrivate(@Param("documentIdList") List<Long> documentIdList);

	@Query("""
    SELECT
        document.id AS id,
        document.title AS title,
        document.description AS description,
        document.fileName AS fileName,
        document.createdAt AS createdAt,
        document.status AS status
    FROM DocumentClusterMembership dcm
    JOIN dcm.document document
    WHERE dcm.cluster.id IN :clusterIdList
        AND document.status = 'UPLOADED' AND document.scanStatus = 'PASSED' AND document.moderationStatus = 'PASSED'
        AND EXISTS (
            SELECT dd.id
            FROM DirectoryDocument dd
            JOIN dd.directory directory
            WHERE dd.document.id = document.id
                AND directory.clazz.privacy = 'PUBLIC'
        )
    ORDER BY dcm.membership DESC
    """)
	List<DocumentBaseProjection> findAllByClusterIdInAndPublicClass(
			@Param("clusterIdList") List<Long> clusterIdList,
			Pageable pageable
	);

	@Query("""
    SELECT
        document.id AS id,
        document.title AS title,
        document.description AS description,
        document.fileName AS fileName,
        document.createdAt AS createdAt,
        document.status AS status
    FROM DocumentClusterMembership dcm
    JOIN dcm.document document
    WHERE dcm.cluster.model.id = :modelId AND dcm.cluster.clusterIndex = :clusterIndex
        AND document.status = 'UPLOADED' AND document.scanStatus = 'PASSED' AND document.moderationStatus = 'PASSED'
        AND EXISTS (
            SELECT dd.id
            FROM DirectoryDocument dd
            JOIN dd.directory directory
            WHERE dd.document.id = document.id
                AND directory.clazz.privacy = 'PUBLIC'
        )
    ORDER BY dcm.membership DESC
    """)
	List<DocumentBaseProjection> findAllInClusterIndexByModelIdAndPublicClass(
			@Param("clusterIndex") Integer clusterIndex,
			@Param("modelId") Long modelId,
			Pageable pageable
	);

	@Query(value = """
    SELECT
        d.id AS "id",
        d.title AS "title",
        d.description AS "description",
        d.file_name AS "fileName",
        COUNT(DISTINCT dv.id) AS "viewCount",
        COUNT(DISTINCT dd.id) AS "downloadCount",
        COUNT(DISTINCT db_all.id) AS "bookmarkCount",
        CASE
            WHEN db_user.id IS NOT NULL THEN true
            ELSE false
        END AS "isBookmarked",
        u.id AS "creatorUserId",
        u.display_name AS "creatorDisplayName",
        u.avatar_url AS "creatorAvatarUrl",
        d.created_at AS "createdAt",
        d.status AS "status",
        dcm.membership AS "membership"
    FROM document_cluster_memberships dcm
    JOIN recommendation_clusters rc ON rc.id = dcm.cluster_id
    JOIN documents d ON d.id = dcm.document_id
    JOIN users u ON d.creator_user_id = u.id
    LEFT JOIN document_views dv ON d.id = dv.document_id
    LEFT JOIN document_downloads dd ON d.id = dd.document_id
    LEFT JOIN document_bookmarks db_all ON d.id = db_all.document_id
    LEFT JOIN document_bookmarks db_user ON d.id = db_user.document_id AND :userId = db_user.creator_user_id
    WHERE rc.model_id = :modelId
        AND rc.cluster_index = :clusterIndex
        AND d.status = 'UPLOADED' AND d.scan_status = 'PASSED' AND d.moderation_status = 'PASSED' AND d.ai_status='INDEXED'
        AND EXISTS (
            SELECT 1
            FROM directory_documents dd2
            JOIN directories dir ON dir.id = dd2.directory_id
            JOIN classes c ON c.id = dir.class_id
            WHERE dd2.document_id = d.id AND c.external_ai_enabled
                AND c.privacy = 'PUBLIC'
        )
    GROUP BY
        d.id,
        d.title,
        d.description,
        d.file_name,
        db_user.id,
        u.id,
        u.display_name,
        u.avatar_url,
        d.created_at,
        d.status,
        dcm.membership
    ORDER BY dcm.membership DESC
    """, nativeQuery = true)
	List<DocumentRecommendationProjection> findAllInClusterIndexByModelIdAndPublicClass_native(
			@Param("userId") Long userId,
			@Param("clusterIndex") Integer clusterIndex,
			@Param("modelId") Long modelId,
			Pageable pageable
	);

	@Query(value = """
    SELECT
        d.id AS "id",
        d.title AS "title",
        d.description AS "description",
        d.file_name AS "fileName",
        COUNT(DISTINCT dv.id) AS "viewCount",
        COUNT(DISTINCT dd.id) AS "downloadCount",
        COUNT(DISTINCT db_all.id) AS "bookmarkCount",
        CASE
            WHEN db_user.id IS NOT NULL THEN true
            ELSE false
        END AS "isBookmarked",
        u.id AS "creatorUserId",
        u.display_name AS "creatorDisplayName",
        u.avatar_url AS "creatorAvatarUrl",
        d.created_at AS "createdAt",
        d.status AS "status",
        d.embedding <=> CAST(:embedding AS vector) AS "cosineDistance",
        (1 - (d.embedding <=> CAST(:embedding AS vector))) AS "cosineSimilarity"
    FROM documents d
    JOIN users u ON d.creator_user_id = u.id
    LEFT JOIN document_views dv ON d.id = dv.document_id
    LEFT JOIN document_downloads dd ON d.id = dd.document_id
    LEFT JOIN document_bookmarks db_all ON d.id = db_all.document_id
    LEFT JOIN document_bookmarks db_user ON d.id = db_user.document_id AND :userId = db_user.creator_user_id
    WHERE d.status = 'UPLOADED' AND d.scan_status = 'PASSED' AND d.moderation_status = 'PASSED' AND d.ai_status='INDEXED'
        AND EXISTS (
            SELECT 1
            FROM directory_documents dd2
            JOIN directories dir ON dir.id = dd2.directory_id
            JOIN classes c ON c.id = dir.class_id
            WHERE dd2.document_id = d.id AND c.external_ai_enabled
                AND (
                    c.privacy = 'PUBLIC'
                    OR EXISTS (
                        SELECT 1
                        FROM class_users cu
                        WHERE cu.class_id = c.id
                            AND cu.user_id = :userId
                    )
                )
        )
    GROUP BY
        d.id,
        d.title,
        d.description,
        d.file_name,
        db_user.id,
        u.id,
        u.display_name,
        u.avatar_url,
        d.created_at,
        d.status,
        "cosineDistance",
        "cosineSimilarity"
    ORDER BY "cosineDistance" ASC
    LIMIT :limit
    """, nativeQuery = true)
	List<DocumentRecommendationProjection> findAllByEmbeddingCompare(
			@Param("userId") Long userId,
			@Param("embedding") float[] embedding,
			@Param("limit") int limit
	);

	@Query("""
    SELECT
        dir.id AS id,
        dir.clazz.id AS classId,
        dir.slug AS slug
    FROM DirectoryDocument dd
    JOIN dd.directory dir
    WHERE dd.document.id = :documentId
    """)
	Optional<DirectorySlugProjection> findDirectoryByDocumentId(
			@Param("documentId") Long documentId
	);

	@Query("""
    SELECT dir.clazz.id AS id
    FROM DirectoryDocument dd
    JOIN dd.directory dir
    WHERE dd.document.id = :documentId
    """)
	Optional<IdProjection> findClassByDocumentId(
			@Param("documentId") Long documentId
	);

	@Query(DETAIL + """
    WHERE d.creator.id = :creatorUserId AND d.status = 'UPLOADED' AND d.scanStatus = 'PASSED' AND d.moderationStatus = 'PASSED'
		AND EXISTS (SELECT link.id FROM DirectoryDocument link WHERE link.document.id=d.id AND
			(link.directory.clazz.privacy='PUBLIC' OR EXISTS (SELECT cu.id FROM ClassUser cu
				WHERE cu.clazz.id=link.directory.clazz.id AND cu.user.id=:clientUserId)))
	ORDER BY d.createdAt DESC, d.id DESC
    """)
	List<DocumentDetailProjection> findVisibleDocumentsByCreator(
			@Param("creatorUserId") Long creatorUserId,
			@Param("clientUserId") Long clientUserId
	);

	@Query(value = """
		select dc.content from document_chunks dc join documents d on d.id=dc.document_id
		join directory_documents dd on dd.document_id=d.id join directories dir on dir.id=dd.directory_id
		join classes c on c.id=dir.class_id
		where d.id=:id and d.status='UPLOADED' and d.scan_status='PASSED' and d.moderation_status='PASSED'
		and (c.privacy='PUBLIC' or exists(select 1 from class_users cu where cu.user_id=:actor and cu.class_id=c.id))
		order by dc."index"
		""", nativeQuery=true)
	List<String> previewText(@Param("id") Long id, @Param("actor") Long actor);

	// Minimal status rows follow ClassAccessPolicy.canManageItem in one database snapshot.
	@Query(value = """
		select d.id as id, d.status as status, d.file_name as "fileName", d.created_at as "createdAt"
		from directory_documents dd join documents d on d.id=dd.document_id
		join directories dir on dir.id=dd.directory_id join classes c on c.id=dir.class_id
		join class_users actor on actor.class_id=c.id and actor.user_id=:actor
		left join class_users author on author.class_id=c.id and author.user_id=d.creator_user_id
		where dd.directory_id=:directory and d.status<>'UPLOADED' and d.creator_user_id is not null
		  and (actor.role='CLASS_ADMIN' or (actor.role='CLASS_MEMBER' and (
		       d.creator_user_id=actor.user_id or (
		       cast(actor.permissions as jsonb) @> cast('["MANAGE_DOCUMENT"]' as jsonb)
		       and c.owner_user_id<>d.creator_user_id and author.role is distinct from 'CLASS_ADMIN'))))
		order by d.created_at desc, d.id desc
		""", nativeQuery = true)
	List<DocumentDetailProjection> pending(@Param("directory") Long directory, @Param("actor") Long actor);
}
