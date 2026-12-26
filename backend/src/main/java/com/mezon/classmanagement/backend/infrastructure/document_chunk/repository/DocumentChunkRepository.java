package com.mezon.classmanagement.backend.infrastructure.document_chunk.repository;

import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.projection.DocumentChunkBaseProjection;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.projection.DocumentChunkSearchProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DocumentChunkRepository extends JpaRepository<DocumentChunk, Long> {

	@Query(value = """
	SELECT
		dc.id AS "id",
		dc.document_id AS "documentId",
		dc.index AS "index",
		dc.content AS "content",
		d.title AS "documentTitle",
		d.file_name AS "documentFileName",
		(dc.embedding <=> CAST(:embedding AS vector)) AS "cosineDistance",
		(1 - (dc.embedding <=> CAST(:embedding AS vector))) AS "cosineSimilarity"
	FROM document_chunks dc
	JOIN documents d ON d.id = dc.document_id
	WHERE d.status = 'UPLOADED' AND d.scan_status='PASSED' AND d.moderation_status='PASSED'
                AND d.ai_status='INDEXED' AND dc.embedding IS NOT NULL
		AND (CAST(:documentId AS bigint) IS NULL OR dc.document_id = :documentId)
		AND EXISTS (
			SELECT 1 FROM directory_documents dd
			JOIN directories dir ON dir.id = dd.directory_id
			JOIN classes cls ON cls.id = dir.class_id AND cls.external_ai_enabled
			WHERE dd.document_id = dc.document_id
				AND (CAST(:classId AS bigint) IS NULL OR cls.id = :classId)
				AND (cls.privacy = 'PUBLIC' OR EXISTS (
					SELECT 1 FROM class_users cu
					WHERE cu.class_id = cls.id AND cu.user_id = :userId
				))
		)
	ORDER BY dc.embedding <=> CAST(:embedding AS vector) ASC
	LIMIT :limit
	""", nativeQuery = true
	)
	List<DocumentChunkSearchProjection> searchVisibleChunks(
			@Param("userId") Long userId,
			@Param("classId") Long classId,
			@Param("documentId") Long documentId,
			@Param("embedding") float[] embedding,
			@Param("limit") int limit
	);

	@Query(value = """
	SELECT
		dc.id AS "id",
		dc.document_id AS "documentId",
		dc.index AS "index",
		dc.content AS "content",
		d.title AS "documentTitle",
		d.file_name AS "documentFileName",
		(dc.embedding <=> CAST(:embedding AS vector)) AS "cosineDistance",
		(1 - (dc.embedding <=> CAST(:embedding AS vector))) AS "cosineSimilarity"
	FROM document_chunks dc
	JOIN documents d ON d.id = dc.document_id
            AND d.status='UPLOADED' AND d.scan_status='PASSED' AND d.moderation_status='PASSED'
            AND d.ai_status='INDEXED' AND dc.embedding IS NOT NULL
            AND EXISTS (SELECT 1 FROM directory_documents link JOIN directories folder ON folder.id=link.directory_id
                JOIN classes c ON c.id=folder.class_id WHERE link.document_id=d.id AND c.privacy='PUBLIC' AND c.external_ai_enabled)
	ORDER BY dc.embedding <=> CAST(:embedding AS vector) ASC
	LIMIT :limit
	""", nativeQuery = true
	)
	List<DocumentChunkSearchProjection> searchInAllSystemDocument(
			@Param("embedding") float[] embedding,
			@Param("limit") int limit
	);

	@Query(value = """
    SELECT
        dc.id AS "id",
        dc.document_id AS "documentId",
        dc.index AS "index",
        dc.content AS "content",
        d.title AS "documentTitle",
        d.file_name AS "documentFileName",
        (dc.embedding <=> CAST(:embedding AS vector)) AS "cosineDistance",
        (1 - (dc.embedding <=> CAST(:embedding AS vector))) AS "cosineSimilarity"
    FROM document_chunks dc
    JOIN documents d ON d.id = dc.document_id
            AND d.status='UPLOADED' AND d.scan_status='PASSED' AND d.moderation_status='PASSED'
            AND d.ai_status='INDEXED' AND dc.embedding IS NOT NULL
            AND EXISTS (SELECT 1 FROM directory_documents link JOIN directories folder ON folder.id=link.directory_id
                JOIN classes c ON c.id=folder.class_id WHERE link.document_id=d.id AND c.privacy='PUBLIC' AND c.external_ai_enabled)
    WHERE EXISTS (
        SELECT 1
        FROM directory_documents dd
        JOIN directories dir
        	ON dir.id = dd.directory_id
        WHERE dd.document_id = dc.document_id
        	AND dir.class_id = :classId
    )
    ORDER BY dc.embedding <=> CAST(:embedding AS vector) ASC
    LIMIT :limit
    """, nativeQuery = true)
	List<DocumentChunkSearchProjection> searchInAllClassDocument(
			@Param("classId") Long classId,
			@Param("embedding") float[] embedding,
			@Param("limit") int limit
	);

	@Query(value = """
	SELECT
		dc.id AS "id",
		dc.document_id AS "documentId",
		dc.index AS "index",
		dc.content AS "content",
		d.title AS "documentTitle",
		d.file_name AS "documentFileName",
		(dc.embedding <=> CAST(:embedding AS vector)) AS "cosineDistance",
		(1 - (dc.embedding <=> CAST(:embedding AS vector))) AS "cosineSimilarity"
	FROM document_chunks dc
	JOIN documents d ON d.id = dc.document_id
            AND d.status='UPLOADED' AND d.scan_status='PASSED' AND d.moderation_status='PASSED'
            AND d.ai_status='INDEXED' AND dc.embedding IS NOT NULL
            AND EXISTS (SELECT 1 FROM directory_documents link JOIN directories folder ON folder.id=link.directory_id
                JOIN classes c ON c.id=folder.class_id WHERE link.document_id=d.id AND c.privacy='PUBLIC' AND c.external_ai_enabled)
	WHERE dc.document_id = :documentId
	ORDER BY "cosineDistance" ASC
	LIMIT :limit
	""", nativeQuery = true
	)
	List<DocumentChunkSearchProjection> searchInOneDocument(
			@Param("documentId") Long documentId,
			@Param("embedding") float[] embedding,
			@Param("limit") int limit
	);

	@Query("""
	SELECT
		dc.id AS id,
		dc.document.id AS documentId,
		dc.index AS index,
		dc.content AS content
	FROM DocumentChunk dc
	WHERE dc.document.id = :documentId
	ORDER BY dc.index ASC
	""")
	List<DocumentChunkBaseProjection> findByDocument_IdOrderByIndexAsc(@Param("documentId") Long documentId);
}
