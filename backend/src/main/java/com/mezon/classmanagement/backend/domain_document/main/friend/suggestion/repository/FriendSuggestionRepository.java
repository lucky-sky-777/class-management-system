package com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.repository;

import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.projection.CandidateSignalProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FriendSuggestionRepository extends JpaRepository<User, Long> {

    @Query(value = """
        WITH excluded_users AS (
            SELECT following_user_id AS uid
            FROM followings
            WHERE user_id = :clientUserId
            UNION
            SELECT :clientUserId AS uid
        ),
        my_friends AS (
            SELECT CASE WHEN f.user_1_id = :clientUserId THEN f.user_2_id ELSE f.user_1_id END AS fid
            FROM friends f
            WHERE f.user_1_id = :clientUserId OR f.user_2_id = :clientUserId
        ),
        mutual_counts AS (
            SELECT
                CASE WHEN f.user_1_id = mf.fid THEN f.user_2_id ELSE f.user_1_id END AS candidate_id,
                COUNT(*) AS mutual_count
            FROM friends f
            JOIN my_friends mf ON (f.user_1_id = mf.fid OR f.user_2_id = mf.fid)
            GROUP BY candidate_id
        ),
        shared_classes AS (
            SELECT
                cu2.user_id AS candidate_id,
                COUNT(DISTINCT cu2.class_id) AS shared_class_count,
                MAX(c.name) AS sample_class_name
            FROM class_users cu1
            JOIN class_users cu2 ON cu1.class_id = cu2.class_id AND cu2.user_id <> :clientUserId
            JOIN classes c ON c.id = cu2.class_id
            WHERE cu1.user_id = :clientUserId
                AND (CAST(:classId AS bigint) IS NULL OR cu1.class_id = :classId)
            GROUP BY cu2.user_id
        ),
        shared_groups AS (
            SELECT
                gu2.user_id AS candidate_id,
                COUNT(DISTINCT gu2.group_id) AS shared_group_count
            FROM group_users gu1
            JOIN group_users gu2
                ON gu1.class_id = gu2.class_id
                AND gu1.group_id = gu2.group_id
                AND gu2.user_id <> :clientUserId
            WHERE gu1.user_id = :clientUserId
            GROUP BY gu2.user_id
        ),
        incoming_followers AS (
            SELECT fl.follower_user_id AS candidate_id
            FROM followers fl
            WHERE fl.user_id = :clientUserId
        )
        SELECT
            u.id AS userId,
            COALESCE(mc.mutual_count, 0) AS mutualFriendCount,
            COALESCE(sc.shared_class_count, 0) AS sharedClassCount,
            sc.sample_class_name AS sampleClassName,
            COALESCE(sg.shared_group_count, 0) AS sharedGroupCount,
            CASE WHEN inf.candidate_id IS NOT NULL THEN true ELSE false END AS isFollower,
            CASE
                WHEN :hasValidVector = true
                    AND (u.embedding <=> CAST(:userVector AS vector)) IS NOT NULL
                    AND (u.embedding <=> CAST(:userVector AS vector)) <> 'NaN'::float8
                THEN GREATEST(0.0, 1.0 - (u.embedding <=> CAST(:userVector AS vector)))
                ELSE 0.0
            END AS vectorSimilarity
        FROM users u
        LEFT JOIN mutual_counts mc ON mc.candidate_id = u.id
        LEFT JOIN shared_classes sc ON sc.candidate_id = u.id
        LEFT JOIN shared_groups sg ON sg.candidate_id = u.id
        LEFT JOIN incoming_followers inf ON inf.candidate_id = u.id
        WHERE u.id NOT IN (SELECT uid FROM excluded_users)
            AND u.status <> 'BANNED'
            AND (CAST(:classId AS bigint) IS NULL OR sc.shared_class_count > 0)
        ORDER BY
            (CASE WHEN inf.candidate_id IS NOT NULL THEN 3 ELSE 0 END
             + COALESCE(sc.shared_class_count, 0) * 2
             + COALESCE(mc.mutual_count, 0) * 2
             + COALESCE(sg.shared_group_count, 0) * 2) DESC,
            u.joined_at DESC
        LIMIT :candidateLimit
        """, nativeQuery = true)
    List<CandidateSignalProjection> findCandidateSignals(
            @Param("clientUserId") Long clientUserId,
            @Param("classId") Long classId,
            @Param("hasValidVector") boolean hasValidVector,
            @Param("userVector") float[] userVector,
            @Param("candidateLimit") int candidateLimit
    );

}
