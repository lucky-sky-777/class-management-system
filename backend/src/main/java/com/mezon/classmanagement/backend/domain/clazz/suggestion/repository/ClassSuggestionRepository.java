package com.mezon.classmanagement.backend.domain.clazz.suggestion.repository;

import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.projection.ClassSuggestionSignalProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClassSuggestionRepository extends JpaRepository<Class, Long> {

    @Query(value = """
        WITH excluded_classes AS (
            SELECT cu.class_id AS cid
            FROM class_users cu
            WHERE cu.user_id = :clientUserId
            UNION
            SELECT cur.class_id AS cid
            FROM classuser_requests cur
            WHERE cur.creator_user_id = :clientUserId
                AND cur.status = 'PENDING'
        ),
        my_friends AS (
            SELECT CASE WHEN f.user_1_id = :clientUserId THEN f.user_2_id ELSE f.user_1_id END AS fid
            FROM friends f
            WHERE f.user_1_id = :clientUserId OR f.user_2_id = :clientUserId
        ),
        friend_class_stats AS (
            SELECT
                cu.class_id AS cid,
                COUNT(DISTINCT cu.user_id) AS friend_count,
                MAX(COALESCE(u.display_name, u.username)) AS sample_friend_name
            FROM class_users cu
            JOIN my_friends mf ON cu.user_id = mf.fid
            JOIN users u ON u.id = cu.user_id
            GROUP BY cu.class_id
        ),
        following_class_stats AS (
            SELECT
                cu.class_id AS cid,
                COUNT(DISTINCT cu.user_id) AS following_count
            FROM class_users cu
            JOIN followings fl ON fl.following_user_id = cu.user_id
            LEFT JOIN my_friends mf ON mf.fid = cu.user_id
            WHERE fl.user_id = :clientUserId
                AND mf.fid IS NULL
            GROUP BY cu.class_id
        ),
        member_counts AS (
            SELECT
                cu.class_id AS cid,
                COUNT(*) AS member_count
            FROM class_users cu
            GROUP BY cu.class_id
        ),
        document_counts AS (
            SELECT
                dir.class_id AS cid,
                COUNT(DISTINCT doc.id) AS document_count
            FROM directories dir
            JOIN directory_documents dd ON dd.directory_id = dir.id
            JOIN documents doc ON doc.id = dd.document_id
            WHERE doc.status = 'UPLOADED' AND doc.scan_status='PASSED' AND doc.moderation_status='PASSED'
            GROUP BY dir.class_id
        )
        SELECT
            c.id AS classId,
            COALESCE(mc.member_count, 0) AS memberCount,
            COALESCE(dc.document_count, 0) AS documentCount,
            COALESCE(fcs.friend_count, 0) AS friendCount,
            fcs.sample_friend_name AS sampleFriendName,
            COALESCE(flcs.following_count, 0) AS followingCount,
            CASE
                WHEN :hasValidVector = true
                    AND (c.embedding <=> CAST(:userVector AS vector)) IS NOT NULL
                    AND (c.embedding <=> CAST(:userVector AS vector)) <> 'NaN'::float8
                THEN GREATEST(0.0, 1.0 - (c.embedding <=> CAST(:userVector AS vector)))
                ELSE 0.0
            END AS vectorSimilarity
        FROM classes c
        LEFT JOIN member_counts mc ON mc.cid = c.id
        LEFT JOIN document_counts dc ON dc.cid = c.id
        LEFT JOIN friend_class_stats fcs ON fcs.cid = c.id
        LEFT JOIN following_class_stats flcs ON flcs.cid = c.id
        WHERE c.id NOT IN (SELECT cid FROM excluded_classes)
            AND (c.privacy = 'PUBLIC' OR COALESCE(fcs.friend_count, 0) > 0)
        ORDER BY
            (COALESCE(fcs.friend_count, 0) * 5
             + COALESCE(flcs.following_count, 0) * 2
             + COALESCE(mc.member_count, 0)
             + COALESCE(dc.document_count, 0)) DESC,
            c.created_at DESC
        LIMIT :candidateLimit
        """, nativeQuery = true)
    List<ClassSuggestionSignalProjection> findCandidateSignals(
            @Param("clientUserId") Long clientUserId,
            @Param("hasValidVector") boolean hasValidVector,
            @Param("userVector") float[] userVector,
            @Param("candidateLimit") int candidateLimit
    );

}
