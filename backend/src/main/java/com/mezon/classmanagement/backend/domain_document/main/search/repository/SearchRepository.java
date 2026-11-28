package com.mezon.classmanagement.backend.domain_document.main.search.repository;

import com.mezon.classmanagement.backend.domain_document.component.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.domain_document.main.search.dto.response.SearchResultDtoProjection;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SearchRepository extends Repository<DocumentChunk, Long> {

    @Query(value = """
	SELECT
	    s.document_id      AS "id",
	    doc.title          AS "title",
	    doc.description    AS "description",
	    doc.file_name      AS "fileName",

	    (SELECT COUNT(*) FROM document_downloads dl
	      WHERE dl.document_id = s.document_id) AS "downloadCount",

	    EXISTS (
	        SELECT 1 FROM document_bookmarks bm
	        WHERE bm.document_id = s.document_id
	          AND bm.creator_user_id = :userId
	    ) AS "isBookmarked",

	    u.id           AS "creatorUserId",
	    u.display_name AS "creatorDisplayName",
	    u.avatar_url   AS "creatorAvatarUrl",
	    doc.created_at AS "createdAt",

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
	                               AND dstat.status = 'UPLOADED'
	    JOIN directory_documents dd ON dd.document_id = dc.document_id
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
	        (CAST(:classId AS bigint)         IS NULL OR cls.id = :classId)
	        AND (CAST(:directoryId AS bigint) IS NULL OR dir.id = :directoryId)
	        AND (CAST(:documentId AS bigint)  IS NULL OR dc.document_id = :documentId)
		    AND LENGTH(TRIM(dc.content)) >= 50
	    ORDER BY dc.embedding <=> CAST(:embedding AS vector) ASC
	    LIMIT :candidateLimit
	) s
	JOIN documents doc ON doc.id = s.document_id
	JOIN users u       ON u.id = doc.creator_user_id
	WHERE s.score >= :minScore
	ORDER BY s.score DESC
	""", nativeQuery = true)
    List<SearchResultDtoProjection> searchForUser(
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
	    s.document_id      AS "id",
	    doc.title          AS "title",
	    doc.description    AS "description",
	    doc.file_name      AS "fileName",

	    (SELECT COUNT(*) FROM document_downloads dl
	      WHERE dl.document_id = s.document_id) AS "downloadCount",

	    EXISTS (
	        SELECT 1 FROM document_bookmarks bm
	        WHERE bm.document_id = s.document_id
	          AND bm.creator_user_id = :userId
	    ) AS "isBookmarked",

	    u.id           AS "creatorUserId",
	    u.display_name AS "creatorDisplayName",
	    u.avatar_url   AS "creatorAvatarUrl",
	    doc.created_at AS "createdAt",

	    s.class_id       AS "classId",
	    s.class_name     AS "className",
	    s.directory_id   AS "directoryId",
	    s.directory_name AS "directoryName",
	    s.chunk_index    AS "chunkIndex",
	    s.chunk_text     AS "chunkText",
	    s.score          AS "score",
	    'keyword'        AS "matchType"
	FROM (
	    SELECT DISTINCT ON (dc.document_id)
    	        dc.document_id,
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
    	    FROM document_chunks dc
    	    JOIN documents d2           ON d2.id = dc.document_id
    	                               AND d2.status = 'UPLOADED'
    	    JOIN directory_documents dd ON dd.document_id = dc.document_id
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
    	        (
    	            d2.title       ILIKE :pattern
    	            OR d2.file_name   ILIKE :pattern
    	            OR d2.description ILIKE :pattern
    	            OR dc.content     ILIKE :pattern
    	        )
    	        AND (CAST(:classId AS bigint)     IS NULL OR cls.id = :classId)
    	        AND (CAST(:directoryId AS bigint) IS NULL OR dir.id = :directoryId)
    	        AND (CAST(:documentId AS bigint)  IS NULL OR dc.document_id = :documentId)
    	    ORDER BY dc.document_id, score DESC, dc.index
    	    LIMIT :candidateLimit
    	) s
	JOIN documents doc ON doc.id = s.document_id
	JOIN users u       ON u.id = doc.creator_user_id
	ORDER BY s.score DESC, s.document_id, s.chunk_index
	""", nativeQuery = true)
	List<SearchResultDtoProjection> keywordSearchForUser(
			@Param("userId") Long userId,
			@Param("pattern") String pattern,
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId,
			@Param("documentId") Long documentId,
			@Param("candidateLimit") int candidateLimit
	);

	@Query(value = """
	SELECT
	    s.document_id      AS "id",
	    doc.title          AS "title",
	    doc.description    AS "description",
	    doc.file_name      AS "fileName",

	    (SELECT COUNT(*) FROM document_downloads dl
	      WHERE dl.document_id = s.document_id) AS "downloadCount",

	    EXISTS (
	        SELECT 1 FROM document_bookmarks bm
	        WHERE bm.document_id = s.document_id
	          AND bm.creator_user_id = :userId
	    ) AS "isBookmarked",

	    u.id           AS "creatorUserId",
	    u.display_name AS "creatorDisplayName",
	    u.avatar_url   AS "creatorAvatarUrl",
	    doc.created_at AS "createdAt",

	    s.class_id       AS "classId",
	    s.class_name     AS "className",
	    s.directory_id   AS "directoryId",
	    s.directory_name AS "directoryName",
	    s.chunk_index    AS "chunkIndex",
	    s.chunk_text     AS "chunkText",
	    s.score          AS "score",
	    'exact'          AS "matchType"
	FROM (
	    SELECT DISTINCT ON (dc.document_id)
	        dc.document_id,
	        dc.index   AS chunk_index,
	        dc.content AS chunk_text,
	        dir.id     AS directory_id,
	        dir.name   AS directory_name,
	        cls.id     AS class_id,
	        cls.name   AS class_name,
	        (
	            CASE WHEN LOWER(REGEXP_REPLACE(
	                        REGEXP_REPLACE(d2.title, '\\.[^.]+$', ''),
	                        '\\s*[_\\-]+\\s*', ' ', 'g')) = :q
	                 THEN 3 ELSE 0 END
	            + CASE WHEN LOWER(REGEXP_REPLACE(
	                        REGEXP_REPLACE(d2.file_name, '\\.[^.]+$', ''),
	                        '\\s*[_\\-]+\\s*', ' ', 'g')) = :q
	                   THEN 2 ELSE 0 END
	            + CASE WHEN EXISTS (
	                        SELECT 1
	                        FROM document_tags dt
	                        JOIN tags t ON t.id = ANY (dt.tag_ids)
	                        WHERE dt.document_id = d2.id
	                          AND LOWER(t.name) = :q
	                   ) THEN 1 ELSE 0 END
	        )::float8 AS score
	    FROM document_chunks dc
	    JOIN documents d2           ON d2.id = dc.document_id
	                               AND d2.status = 'UPLOADED'
	    JOIN directory_documents dd ON dd.document_id = dc.document_id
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
	        (
	            LOWER(REGEXP_REPLACE(
	                   REGEXP_REPLACE(d2.title, '\\.[^.]+$', ''),
	                        '\\s*[_\\-]+\\s*', ' ', 'g')) = :q
	            OR LOWER(d2.file_name) = :q
	            OR LOWER(REGEXP_REPLACE(
	                   REGEXP_REPLACE(d2.file_name, '\\.[^.]+$', ''),
	                        '\\s*[_\\-]+\\s*', ' ', 'g')) = :q
	            OR EXISTS (
	                SELECT 1
	                FROM document_tags dt2
	                JOIN tags t2 ON t2.id = ANY (dt2.tag_ids)
	                WHERE dt2.document_id = d2.id
	                  AND LOWER(t2.name) = :q
	            )
	        )
	        AND (CAST(:classId AS bigint)     IS NULL OR cls.id = :classId)
	        AND (CAST(:directoryId AS bigint) IS NULL OR dir.id = :directoryId)
	        AND (CAST(:documentId AS bigint)  IS NULL OR dc.document_id = :documentId)
	    ORDER BY dc.document_id, score DESC, dc.index
	    LIMIT :candidateLimit
	) s
	JOIN documents doc ON doc.id = s.document_id
	JOIN users u       ON u.id = doc.creator_user_id
	ORDER BY s.score DESC, s.document_id
	""", nativeQuery = true)
	List<SearchResultDtoProjection> exactSearchForUser(
			@Param("userId") Long userId,
			@Param("q") String q,
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId,
			@Param("documentId") Long documentId,
			@Param("candidateLimit") int candidateLimit
	);

	@Query(value = """
	SELECT
	    s.document_id      AS "id",
	    doc.title          AS "title",
	    doc.description    AS "description",
	    doc.file_name      AS "fileName",

	    (SELECT COUNT(*) FROM document_downloads dl
	      WHERE dl.document_id = s.document_id) AS "downloadCount",

	    EXISTS (
	        SELECT 1 FROM document_bookmarks bm
	        WHERE bm.document_id = s.document_id
	          AND bm.creator_user_id = :userId
	    ) AS "isBookmarked",

	    u.id           AS "creatorUserId",
	    u.display_name AS "creatorDisplayName",
	    u.avatar_url   AS "creatorAvatarUrl",
	    doc.created_at AS "createdAt",

	    s.class_id       AS "classId",
	    s.class_name     AS "className",
	    s.directory_id   AS "directoryId",
	    s.directory_name AS "directoryName",
	    s.chunk_index    AS "chunkIndex",
	    s.chunk_text     AS "chunkText",
	    s.score          AS "score",
	    'autotag'        AS "matchType"
	FROM (
	    SELECT DISTINCT ON (dc.document_id)
	        dc.document_id,
	        dc.index   AS chunk_index,
	        dc.content AS chunk_text,
	        dir.id     AS directory_id,
	        dir.name   AS directory_name,
	        cls.id     AS class_id,
	        cls.name   AS class_name,
	        (
	            SELECT COUNT(*)
	            FROM unnest(dt.internal_tags) it
	            WHERE it = ANY (string_to_array(:queryTags, ','))
	        )::float8 AS score
	    FROM document_chunks dc
	    JOIN documents d2           ON d2.id = dc.document_id
	                               AND d2.status = 'UPLOADED'
	    JOIN document_tags dt       ON dt.document_id = d2.id
	    JOIN directory_documents dd ON dd.document_id = dc.document_id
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
	        dt.internal_tags && string_to_array(:queryTags, ',')
	        AND (CAST(:classId AS bigint)     IS NULL OR cls.id = :classId)
	        AND (CAST(:directoryId AS bigint) IS NULL OR dir.id = :directoryId)
	        AND (CAST(:documentId AS bigint)  IS NULL OR dc.document_id = :documentId)
	    ORDER BY dc.document_id, score DESC, dc.index
	    LIMIT :candidateLimit
	) s
	JOIN documents doc ON doc.id = s.document_id
	JOIN users u       ON u.id = doc.creator_user_id
	ORDER BY s.score DESC, s.document_id
	""", nativeQuery = true)
	List<SearchResultDtoProjection> autotagSearchForUser(
			@Param("userId") Long userId,
			@Param("queryTags") String queryTags,
			@Param("classId") Long classId,
			@Param("directoryId") Long directoryId,
			@Param("documentId") Long documentId,
			@Param("candidateLimit") int candidateLimit
	);


}
