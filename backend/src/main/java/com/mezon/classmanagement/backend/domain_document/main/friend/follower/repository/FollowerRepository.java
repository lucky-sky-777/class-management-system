package com.mezon.classmanagement.backend.domain_document.main.friend.follower.repository;

import com.mezon.classmanagement.backend.domain_document.main.friend.follower.entity.Follower;
import com.mezon.classmanagement.backend.domain_document.main.friend.follower.projection.FollowerWithUserProjection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FollowerRepository extends JpaRepository<Follower, Long> {

    Optional<Follower> findByUser_IdAndFollower_Id(Long userId, Long followerId);

    boolean existsByUser_IdAndFollower_Id(Long userId, Long followerId);

    @Query(
        value = """
            SELECT
                f.id AS id,
                f.receivedAt AS receivedAt,
                u.id AS followerId,
                u.provider AS followerProvider,
                u.username AS followerUsername,
                u.displayName AS followerDisplayName,
                u.avatarUrl AS followerAvatarUrl,
                u.phone AS followerPhone,
                u.email AS followerEmail,
                u.school AS followerSchool,
                u.major AS followerMajor,
                u.joinedAt AS followerJoinedAt
            FROM Follower f
            JOIN f.follower u
            WHERE f.user.id = :userId
            """,
        countQuery = """
            SELECT COUNT(f.id)
            FROM Follower f
            WHERE f.user.id = :userId
            """
    )
    Page<FollowerWithUserProjection> findByUser_Id(@Param("userId") Long userId, Pageable pageable);

    @Query("""
        SELECT
            f.id AS id,
            f.receivedAt AS receivedAt,
            u.id AS followerId,
            u.provider AS followerProvider,
            u.username AS followerUsername,
            u.displayName AS followerDisplayName,
            u.avatarUrl AS followerAvatarUrl,
            u.phone AS followerPhone,
            u.email AS followerEmail,
            u.school AS followerSchool,
            u.major AS followerMajor,
            u.joinedAt AS followerJoinedAt
        FROM Follower f
        JOIN f.follower u
        WHERE f.user.id = :userId
        """)
    List<FollowerWithUserProjection> findByUser_Id(@Param("userId") Long userId);

    Long countByUser_Id(Long userId);

    void deleteByUser_IdAndFollower_Id(Long userId, Long followerId);

}
