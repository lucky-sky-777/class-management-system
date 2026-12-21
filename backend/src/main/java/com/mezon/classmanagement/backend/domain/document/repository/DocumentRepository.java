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

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@SuppressWarnings("SqlRedundantOrderingDirection")
public interface DocumentRepository extends JpaRepository<Document, Long> {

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
		d.fileName AS fileName,
		d.fileExtension AS fileExtension
	FROM Document d
	WHERE d.key = :key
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
		d.fileName AS fileName,
		d.fileExtension AS fileExtension
	FROM Document d
	WHERE d.id = :documentId
	""")
	Optional<DocumentStorageProjection> findStorageById(@Param("documentId") Long documentId);

	@Query("""
	SELECT
		d.id AS id,
		d.key AS key,
		d.fileName AS fileName,
		d.fileExtension AS fileExtension
	FROM Document d
	WHERE d.id IN :documentIds
	""")
	List<DocumentStorageProjection> findStorageByIdIn(@Param("documentIds") Collection<Long> documentIds);

	@Query("""
	SELECT
		d.id AS id,
		d.embedding AS embedding
	FROM Document d
	WHERE d.status = :status
	""")
	List<DocumentEmbeddingProjection> findAllByStatus(@Param("status") Document.Status status);

	@Query("""
	SELECT
		d.id AS id,
		d.embedding AS embedding
	FROM Document d
	""")
	List<DocumentEmbeddingProjection> findAllEmbeddings();

	@Query("""
    SELECT
        d.id AS id,
        d.title AS title,
        d.description AS description,
        d.fileName AS fileName,
        (SELECT COUNT(dv.id) FROM DocumentView dv WHERE dv.document.id = d.id) AS viewCount,
        (SELECT COUNT(dl.id) FROM DocumentDownload dl WHERE dl.document.id = d.id) AS downloadCount,
        (SELECT COUNT(db2.id) FROM DocumentBookmark db2 WHERE db2.document.id = d.id) AS bookmarkCount,
        CASE
            WHEN EXISTS (
                SELECT db.id FROM DocumentBookmark db
                WHERE db.document.id = d.id AND db.creator.id = :clientUserId
            ) THEN true
            ELSE false
        END AS isBookmarked,
        d.creator.id AS creatorUserId,
        d.creator.displayName AS creatorDisplayName,
        d.creator.avatarUrl AS creatorAvatarUrl,
        d.createdAt AS createdAt,
        d.status AS status
    FROM Document d
    WHERE EXISTS (
        SELECT dd.id
        FROM DirectoryDocument dd
        WHERE dd.document.id = d.id
            AND dd.directory.id = :directoryId
    )
    ORDER BY d.createdAt DESC
    """)
	List<DocumentDetailProjection> findByDirectoryId(
			@Param("clientUserId") Long clientUserId,
			@Param("directoryId") Long directoryId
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
        CASE
            WHEN EXISTS (
                SELECT db.id FROM DocumentBookmark db
                WHERE db.document.id = d.id AND db.creator.id = :clientUserId
            ) THEN true
            ELSE false
        END AS isBookmarked,
        d.creator.id AS creatorUserId,
        d.creator.displayName AS creatorDisplayName,
        d.creator.avatarUrl AS creatorAvatarUrl,
        d.createdAt AS createdAt,
        d.status AS status
    FROM Document d
    WHERE d.id = :documentId
    """)
	Optional<DocumentDetailProjection> getById(
			@Param("documentId") Long documentId,
			@Param("clientUserId") Long clientUserId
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
        AND d.status = 'UPLOADED'
        AND EXISTS (
            SELECT 1
            FROM directory_documents dd2
            JOIN directories dir ON dir.id = dd2.directory_id
            JOIN classes c ON c.id = dir.class_id
            WHERE dd2.document_id = d.id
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
    WHERE d.status = 'UPLOADED'
        AND EXISTS (
            SELECT 1
            FROM directory_documents dd2
            JOIN directories dir ON dir.id = dd2.directory_id
            JOIN classes c ON c.id = dir.class_id
            WHERE dd2.document_id = d.id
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

	@Query("""
    SELECT
        d.id AS id,
        d.title AS title,
        d.description AS description,
        d.fileName AS fileName,
        (SELECT COUNT(dv.id) FROM DocumentView dv WHERE dv.document.id = d.id) AS viewCount,
        (SELECT COUNT(dl.id) FROM DocumentDownload dl WHERE dl.document.id = d.id) AS downloadCount,
        (SELECT COUNT(db2.id) FROM DocumentBookmark db2 WHERE db2.document.id = d.id) AS bookmarkCount,
        CASE
            WHEN EXISTS (
                SELECT db.id FROM DocumentBookmark db
                WHERE db.document.id = d.id AND db.creator.id = :clientUserId
            ) THEN true
            ELSE false
        END AS isBookmarked,
        d.creator.id AS creatorUserId,
        d.creator.displayName AS creatorDisplayName,
        d.creator.avatarUrl AS creatorAvatarUrl,
        d.createdAt AS createdAt,
        d.status AS status
    FROM Document d
    WHERE d.creator.id = :creatorUserId
        AND d.status = 'UPLOADED'
        AND (
            :creatorUserId = :clientUserId
            OR EXISTS (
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
                                AND cu.user.id = :clientUserId
                        )
                    )
            )
        )
    ORDER BY d.createdAt DESC
    """)
	List<DocumentDetailProjection> findVisibleDocumentsByCreator(
			@Param("creatorUserId") Long creatorUserId,
			@Param("clientUserId") Long clientUserId
	);

	@Query("""
    SELECT COUNT(d.id)
    FROM Document d
    WHERE d.creator.id = :creatorUserId
        AND d.status = 'UPLOADED'
        AND (
            :creatorUserId = :clientUserId
            OR EXISTS (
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
                                AND cu.user.id = :clientUserId
                        )
                    )
            )
        )
    """)
	long countVisibleDocumentsByCreator(
			@Param("creatorUserId") Long creatorUserId,
			@Param("clientUserId") Long clientUserId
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
        CASE
            WHEN EXISTS (
                SELECT db.id FROM DocumentBookmark db
                WHERE db.document.id = d.id AND db.creator.id = :clientUserId
            ) THEN true
            ELSE false
        END AS isBookmarked,
        d.creator.id AS creatorUserId,
        d.creator.displayName AS creatorDisplayName,
        d.creator.avatarUrl AS creatorAvatarUrl,
        d.createdAt AS createdAt,
        d.status AS status
    FROM Document d
    WHERE d.status = 'UPLOADED'
        AND EXISTS (
            SELECT dd.id
            FROM DirectoryDocument dd
            JOIN dd.directory dir
            WHERE dd.document.id = d.id
                AND (:classId IS NULL OR dir.clazz.id = :classId)
                AND (
                    dir.clazz.privacy = 'PUBLIC'
                    OR EXISTS (
                        SELECT cu.id
                        FROM ClassUser cu
                        WHERE cu.clazz.id = dir.clazz.id
                            AND cu.user.id = :clientUserId
                    )
                )
        )
    ORDER BY d.createdAt DESC
    """)
	List<DocumentDetailProjection> findRecentVisibleDocuments(
			@Param("clientUserId") Long clientUserId,
			@Param("classId") Long classId,
			Pageable pageable
	);

	@Query("""
    SELECT COUNT(dl.id)
    FROM DocumentDownload dl
    WHERE dl.document.creator.id = :creatorUserId
    """)
	long countTotalDownloadsByCreator(@Param("creatorUserId") Long creatorUserId);

}
