package com.mezon.classmanagement.backend.domain.friend.repository;

import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.friend.entity.Friend;
import com.mezon.classmanagement.backend.domain.friend.projection.FriendWithUserProjection;
import com.mezon.classmanagement.backend.domain.friend.projection.MutualFriendCountProjection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface FriendRepository extends JpaRepository<Friend, Long> {

    @Query(value = """
        SELECT pg_advisory_xact_lock(hashtextextended(
            concat('friend:', least(:a, :b), ':', greatest(:a, :b)), 0))
        """, nativeQuery = true)
    void lockPair(@Param("a") Long a, @Param("b") Long b);

    Optional<Friend> findByUser1_IdAndUser2_Id(Long user1Id, Long user2Id);

    boolean existsByUser1_IdAndUser2_Id(Long user1Id, Long user2Id);

    void deleteByUser1_IdAndUser2_Id(Long user1Id, Long user2Id);

    @Query(
        value = """
            SELECT
                f.id AS id,
                f.friendedAt AS friendedAt,
                u.id AS friendId,
                u.provider AS friendProvider,
                u.username AS friendUsername,
                u.displayName AS friendDisplayName,
                u.avatarUrl AS friendAvatarUrl,
                u.phone AS friendPhone,
                u.email AS friendEmail,
                u.school AS friendSchool,
                u.major AS friendMajor,
                u.joinedAt AS friendJoinedAt
            FROM Friend f, User u
            WHERE (
                (f.user1.id = :userId AND u.id = f.user2.id)
                OR (f.user2.id = :userId AND u.id = f.user1.id)
            )
            ORDER BY f.friendedAt DESC, f.id DESC
            """,
        countQuery = """
            SELECT COUNT(f.id)
            FROM Friend f
            WHERE f.user1.id = :userId OR f.user2.id = :userId
            """
    )
    Page<FriendWithUserProjection> findFriendsByUserId(@Param("userId") Long userId, Pageable pageable);

    @Query("""
        SELECT
            f.id AS id,
            f.friendedAt AS friendedAt,
            u.id AS friendId,
            u.provider AS friendProvider,
            u.username AS friendUsername,
            u.displayName AS friendDisplayName,
            u.avatarUrl AS friendAvatarUrl,
            u.phone AS friendPhone,
            u.email AS friendEmail,
            u.school AS friendSchool,
            u.major AS friendMajor,
            u.joinedAt AS friendJoinedAt
        FROM Friend f, User u
        WHERE (
            (f.user1.id = :userId AND u.id = f.user2.id)
            OR (f.user2.id = :userId AND u.id = f.user1.id)
        )
        """)
    List<FriendWithUserProjection> findAllFriendsByUserId(@Param("userId") Long userId);

    Long countByUser1_IdOrUser2_Id(Long userId1, Long userId2);

    @Query(
        value = """
            SELECT
                f.id AS id,
                f.friendedAt AS friendedAt,
                u.id AS friendId,
                u.provider AS friendProvider,
                u.username AS friendUsername,
                u.displayName AS friendDisplayName,
                u.avatarUrl AS friendAvatarUrl,
                u.phone AS friendPhone,
                u.email AS friendEmail,
                u.school AS friendSchool,
                u.major AS friendMajor,
                u.joinedAt AS friendJoinedAt
            FROM Friend f, User u
            WHERE (
                (f.user1.id = :userId AND u.id = f.user2.id)
                OR (f.user2.id = :userId AND u.id = f.user1.id)
            )
            AND (
                LOWER(COALESCE(u.displayName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(u.username) LIKE LOWER(CONCAT('%', :query, '%'))
            )
            ORDER BY f.friendedAt DESC, f.id DESC
            """,
        countQuery = """
            SELECT COUNT(f.id)
            FROM Friend f, User u
            WHERE (
                (f.user1.id = :userId AND u.id = f.user2.id)
                OR (f.user2.id = :userId AND u.id = f.user1.id)
            )
            AND (
                LOWER(COALESCE(u.displayName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(u.username) LIKE LOWER(CONCAT('%', :query, '%'))
            )
            """
    )
    Page<FriendWithUserProjection> searchFriends(
            @Param("userId") Long userId,
            @Param("query") String query,
            Pageable pageable
    );

    @Query("""
        SELECT
            u.id AS id,
            u.provider AS provider,
            u.username AS username,
            u.displayName AS displayName,
            u.avatarUrl AS avatarUrl,
            u.phone AS phone,
            u.email AS email,
            u.school AS school,
            u.major AS major,
            u.joinedAt AS joinedAt
        FROM User u
        WHERE u.id IN (
            SELECT CASE WHEN f1.user1.id = :userA THEN f1.user2.id ELSE f1.user1.id END
            FROM Friend f1 WHERE f1.user1.id = :userA OR f1.user2.id = :userA
        ) AND u.id IN (
            SELECT CASE WHEN f2.user1.id = :userB THEN f2.user2.id ELSE f2.user1.id END
            FROM Friend f2 WHERE f2.user1.id = :userB OR f2.user2.id = :userB
        )
        """)
    List<UserProfileProjection> findMutualFriends(@Param("userA") Long userA, @Param("userB") Long userB);

    @Query("SELECT COUNT(u) FROM User u WHERE u.id IN (" +
            "  SELECT CASE WHEN f1.user1.id = :userA THEN f1.user2.id ELSE f1.user1.id END " +
            "  FROM Friend f1 WHERE f1.user1.id = :userA OR f1.user2.id = :userA" +
            ") AND u.id IN (" +
            "  SELECT CASE WHEN f2.user1.id = :userB THEN f2.user2.id ELSE f2.user1.id END " +
            "  FROM Friend f2 WHERE f2.user1.id = :userB OR f2.user2.id = :userB" +
            ")")
    Long countMutualFriends(@Param("userA") Long userA, @Param("userB") Long userB);

    @Query(value = """
        WITH my_friends AS (
            SELECT CASE WHEN f.user_1_id = :clientUserId THEN f.user_2_id ELSE f.user_1_id END AS fid
            FROM friends f
            WHERE f.user_1_id = :clientUserId OR f.user_2_id = :clientUserId
        )
        SELECT
            CASE WHEN f.user_1_id = mf.fid THEN f.user_2_id ELSE f.user_1_id END AS "candidateId",
            COUNT(*) AS "mutualCount"
        FROM friends f
        JOIN my_friends mf ON (f.user_1_id = mf.fid OR f.user_2_id = mf.fid)
        WHERE (CASE WHEN f.user_1_id = mf.fid THEN f.user_2_id ELSE f.user_1_id END) IN :targetIds
        GROUP BY "candidateId"
        """, nativeQuery = true)
    List<MutualFriendCountProjection> countMutualFriendsInBatch(
            @Param("clientUserId") Long clientUserId,
            @Param("targetIds") Collection<Long> targetIds
    );

}
