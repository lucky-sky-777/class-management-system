package com.mezon.classmanagement.backend.domain.search.repository;

import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.search.projection.SearchMatchProjection;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SearchRepository extends Repository<DocumentChunk, Long> {

	@Query(value = """
        SELECT
            s.document_id    AS "documentId",
            s.class_id       AS "classId",
            s.class_name     AS "className",
            s.directory_id   AS "directoryId",
            s.directory_name AS "directoryName",
            s.chunk_index    AS "chunkIndex",
            s.chunk_text     AS "chunkText",
            s.score          AS "score",
            'semantic'       AS "matchType"
        FROM (
            SELECT
                dc.document_id,
                dc.index   AS chunk_index,
                dc.content AS chunk_text,
                dir.id     AS directory_id,
                dir.name   AS directory_name,
                cls.id     AS class_id,
                cls.name   AS class_name,
                1 - (dc.embedding <=> CAST(:embedding AS vector)) AS score
            FROM document_chunks dc
            JOIN documents dstat        ON dstat.id = dc.document_id
                                       AND dstat.status = 'UPLOADED' AND dstat.scan_status='PASSED' AND dstat.moderation_status='PASSED'
                        AND dstat.ai_status='INDEXED' AND dc.embedding IS NOT NULL
            JOIN directory_documents dd ON dd.document_id = dc.document_id
            JOIN directories dir        ON dir.id = dd.directory_id
            JOIN classes cls            ON cls.id = dir.class_id AND cls.external_ai_enabled
                                       AND (
                                           cls.privacy = 'PUBLIC'
                                           OR EXISTS (
                                               SELECT 1 FROM class_users cu
                                               WHERE cu.class_id = cls.id
                                                 AND cu.user_id = :userId
                                           )
                                       )
            WHERE
                (CAST(:classId AS bigint)         IS NULL OR cls.id = :classId)
                AND (CAST(:directoryId AS bigint) IS NULL OR dir.id = :directoryId)
                AND (CAST(:documentId AS bigint)  IS NULL OR dc.document_id = :documentId)
                AND LENGTH(TRIM(dc.content)) >= 50
            ORDER BY dc.embedding <=> CAST(:embedding AS vector) ASC
            LIMIT :candidateLimit
        ) s
        WHERE s.score >= :minScore
        ORDER BY s.score DESC
        """, nativeQuery = true)
	List<SearchMatchProjection> searchForUser(
			@Param("userId") Long userId,
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId,
			@Param("documentId") Long documentId,
			@Param("embedding") float[] embedding,
			@Param("candidateLimit") int candidateLimit,
			@Param("minScore") double minScore
	);

	@Query(value = """
        SELECT
            t.document_id    AS "documentId",
            t.class_id       AS "classId",
            t.class_name     AS "className",
            t.directory_id   AS "directoryId",
            t.directory_name AS "directoryName",
            t.chunk_index    AS "chunkIndex",
            t.chunk_text     AS "chunkText",
            t.score          AS "score",
            'keyword'        AS "matchType"
        FROM (
            SELECT DISTINCT ON (d2.id)
                d2.id      AS document_id,
                dc.index   AS chunk_index,
                dc.content AS chunk_text,
                dir.id     AS directory_id,
                dir.name   AS directory_name,
                cls.id     AS class_id,
                cls.name   AS class_name,
                (
                    CASE WHEN d2.title       ILIKE :pattern THEN 3 ELSE 0 END
                    + CASE WHEN d2.file_name   ILIKE :pattern THEN 2 ELSE 0 END
                    + CASE WHEN d2.description ILIKE :pattern THEN 1 ELSE 0 END
                    + CASE WHEN dc.content     ILIKE :pattern THEN 1 ELSE 0 END
                )::float8 AS score
            FROM documents d2
            JOIN directory_documents dd  ON dd.document_id = d2.id
            JOIN directories dir         ON dir.id = dd.directory_id
            JOIN classes cls             ON cls.id = dir.class_id
                                        AND (
                                            cls.privacy = 'PUBLIC'
                                            OR EXISTS (
                                                SELECT 1 FROM class_users cu
                                                WHERE cu.class_id = cls.id
                                                  AND cu.user_id = :userId
                                            )
                                        )
            LEFT JOIN document_chunks dc ON dc.document_id = d2.id
            WHERE
                d2.status = 'UPLOADED' AND d2.scan_status='PASSED' AND d2.moderation_status='PASSED'
                AND (
                    d2.title       ILIKE :pattern
                    OR d2.file_name   ILIKE :pattern
                    OR d2.description ILIKE :pattern
                    OR dc.content     ILIKE :pattern
                )
                AND (CAST(:classId AS bigint)     IS NULL OR cls.id = :classId)
                AND (CAST(:directoryId AS bigint) IS NULL OR dir.id = :directoryId)
                AND (CAST(:documentId AS bigint)  IS NULL OR d2.id = :documentId)
            ORDER BY d2.id, score DESC, dc.index NULLS LAST
        ) t
        ORDER BY t.score DESC, t.document_id, t.chunk_index NULLS LAST
        LIMIT :candidateLimit
        """, nativeQuery = true)
	List<SearchMatchProjection> keywordSearchForUser(
			@Param("userId") Long userId,
			@Param("pattern") String pattern,
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId,
			@Param("documentId") Long documentId,
			@Param("candidateLimit") int candidateLimit
	);

	@Query(value = """
        SELECT
            s.document_id    AS "documentId",
            s.class_id       AS "classId",
            s.class_name     AS "className",
            s.directory_id   AS "directoryId",
            s.directory_name AS "directoryName",
            chunk.index      AS "chunkIndex",
            chunk.content    AS "chunkText",
            s.score          AS "score",
            'exact'          AS "matchType"
        FROM (
            SELECT
                d2.id    AS document_id,
                dir.id   AS directory_id,
                dir.name AS directory_name,
                cls.id   AS class_id,
                cls.name AS class_name,
                (
                    CASE WHEN normalize_document_search(d2.title) = normalize_document_search(:q)
                         THEN 3 ELSE 0 END
                    + CASE WHEN normalize_document_search(d2.file_name) = normalize_document_search(:q)
                           THEN 2 ELSE 0 END
                    + CASE WHEN EXISTS (
                                SELECT 1
                                FROM document_tags dt
                                JOIN tags t ON t.id = ANY (dt.tag_ids)
                                WHERE dt.document_id = d2.id
                                  AND normalize_document_search(t.name) = normalize_document_search(:q)
                           ) THEN 1 ELSE 0 END
                )::float8 AS score
            FROM documents d2
            JOIN directory_documents dd ON dd.document_id = d2.id
            JOIN directories dir        ON dir.id = dd.directory_id
            JOIN classes cls            ON cls.id = dir.class_id
                                       AND (
                                           cls.privacy = 'PUBLIC'
                                           OR EXISTS (
                                               SELECT 1 FROM class_users cu
                                               WHERE cu.class_id = cls.id
                                                 AND cu.user_id = :userId
                                           )
                                       )
            WHERE
                d2.status = 'UPLOADED' AND d2.scan_status='PASSED' AND d2.moderation_status='PASSED'
                AND (
                    normalize_document_search(d2.title) = normalize_document_search(:q)
                    OR normalize_document_search(d2.file_name) = normalize_document_search(:q)
                    OR EXISTS (
                        SELECT 1
                        FROM document_tags dt2
                        JOIN tags t2 ON t2.id = ANY (dt2.tag_ids)
                        WHERE dt2.document_id = d2.id
                          AND normalize_document_search(t2.name) = normalize_document_search(:q)
                    )
                )
                AND (CAST(:classId AS bigint)     IS NULL OR cls.id = :classId)
                AND (CAST(:directoryId AS bigint) IS NULL OR dir.id = :directoryId)
                AND (CAST(:documentId AS bigint)  IS NULL OR d2.id = :documentId)
            ORDER BY score DESC, d2.id
            LIMIT :candidateLimit
        ) s
        LEFT JOIN LATERAL (
            SELECT dc.index, dc.content
            FROM document_chunks dc
            WHERE dc.document_id = s.document_id
            ORDER BY dc.index
            LIMIT 1
        ) chunk ON TRUE
        ORDER BY s.score DESC, s.document_id
        """, nativeQuery = true)
	List<SearchMatchProjection> exactSearchForUser(
			@Param("userId") Long userId,
			@Param("q") String q,
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId,
			@Param("documentId") Long documentId,
			@Param("candidateLimit") int candidateLimit
	);

	@Query(value = """
        SELECT
            s.document_id    AS "documentId",
            s.class_id       AS "classId",
            s.class_name     AS "className",
            s.directory_id   AS "directoryId",
            s.directory_name AS "directoryName",
            chunk.index      AS "chunkIndex",
            chunk.content    AS "chunkText",
            s.score          AS "score",
            'autotag'        AS "matchType"
        FROM (
            SELECT
                d2.id    AS document_id,
                dir.id   AS directory_id,
                dir.name AS directory_name,
                cls.id   AS class_id,
                cls.name AS class_name,
                (
                    SELECT COUNT(*)
                    FROM unnest(dt.internal_tags) it
                    WHERE it = ANY (string_to_array(:queryTags, ','))
                )::float8 AS score
            FROM documents d2
            JOIN document_tags dt       ON dt.document_id = d2.id
            JOIN directory_documents dd ON dd.document_id = d2.id
            JOIN directories dir        ON dir.id = dd.directory_id
            JOIN classes cls            ON cls.id = dir.class_id
                                       AND (
                                           cls.privacy = 'PUBLIC'
                                           OR EXISTS (
                                               SELECT 1 FROM class_users cu
                                               WHERE cu.class_id = cls.id
                                                 AND cu.user_id = :userId
                                           )
                                       )
            WHERE
                d2.status = 'UPLOADED' AND d2.scan_status='PASSED' AND d2.moderation_status='PASSED'
                AND dt.internal_tags && string_to_array(:queryTags, ',')
                AND (CAST(:classId AS bigint)     IS NULL OR cls.id = :classId)
                AND (CAST(:directoryId AS bigint) IS NULL OR dir.id = :directoryId)
                AND (CAST(:documentId AS bigint)  IS NULL OR d2.id = :documentId)
            ORDER BY score DESC, d2.id
            LIMIT :candidateLimit
        ) s
        LEFT JOIN LATERAL (
            SELECT dc.index, dc.content
            FROM document_chunks dc
            WHERE dc.document_id = s.document_id
            ORDER BY dc.index
            LIMIT 1
        ) chunk ON TRUE
        ORDER BY s.score DESC, s.document_id
        """, nativeQuery = true)
	List<SearchMatchProjection> autotagSearchForUser(
			@Param("userId") Long userId,
			@Param("queryTags") String queryTags,
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId,
			@Param("documentId") Long documentId,
			@Param("candidateLimit") int candidateLimit
	);

	@Query(value = """
        SELECT
            doc.id          AS "id",
            doc.title       AS "title",
            doc.description AS "description",
            doc.file_name   AS "fileName",
            (SELECT COUNT(*) FROM document_views dv
              WHERE dv.document_id = doc.id) AS "viewCount",
            (SELECT COUNT(*) FROM document_downloads dl
              WHERE dl.document_id = doc.id) AS "downloadCount",
            (SELECT COUNT(*) FROM document_bookmarks bm_all
              WHERE bm_all.document_id = doc.id) AS "bookmarkCount",
            EXISTS (
                SELECT 1 FROM document_bookmarks bm
                WHERE bm.document_id = doc.id
                  AND bm.creator_user_id = :userId
            ) AS "isBookmarked",
            u.id            AS "creatorUserId",
            u.display_name  AS "creatorDisplayName",
            u.avatar_url    AS "creatorAvatarUrl",
            doc.created_at  AS "createdAt",
            doc.status      AS "status"
        FROM documents doc
        JOIN users u ON u.id = doc.creator_user_id
        WHERE doc.id IN (:docIds)
                AND doc.status='UPLOADED' AND doc.scan_status='PASSED' AND doc.moderation_status='PASSED'
                AND EXISTS (SELECT 1 FROM directory_documents dd JOIN directories dir ON dir.id=dd.directory_id
                    JOIN classes c ON c.id=dir.class_id WHERE dd.document_id=doc.id AND (c.privacy='PUBLIC'
                    OR EXISTS (SELECT 1 FROM class_users cu WHERE cu.class_id=c.id AND cu.user_id=:userId)))
        """, nativeQuery = true)
	List<DocumentDetailProjection> findDocumentDetailsByIds(
			@Param("userId") Long userId,
			@Param("docIds") List<Long> docIds
	);

    @Query(value = """
        SELECT EXISTS(SELECT 1 FROM classes c
            LEFT JOIN directories dir ON dir.class_id=c.id
            LEFT JOIN directory_documents dd ON dd.directory_id=dir.id
            LEFT JOIN documents d ON d.id=dd.document_id
            WHERE c.external_ai_enabled AND (c.privacy='PUBLIC' OR EXISTS (
                SELECT 1 FROM class_users cu WHERE cu.class_id=c.id AND cu.user_id=:userId))
            AND (CAST(:classId AS bigint) IS NULL OR c.id=:classId)
            AND (CAST(:directoryId AS bigint) IS NULL OR dir.id=:directoryId)
            AND (CAST(:documentId AS bigint) IS NULL OR (d.id=:documentId AND d.status='UPLOADED'
                AND d.scan_status='PASSED' AND d.moderation_status='PASSED' AND d.ai_status='INDEXED')))
        """, nativeQuery = true)
    boolean canUseAi(@Param("userId") Long userId, @Param("classId") Long classId,
                     @Param("directoryId") Long directoryId, @Param("documentId") Long documentId);
}
