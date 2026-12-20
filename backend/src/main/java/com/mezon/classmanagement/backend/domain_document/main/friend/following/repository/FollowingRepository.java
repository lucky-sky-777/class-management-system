package com.mezon.classmanagement.backend.domain_document.main.friend.following.repository;

import com.mezon.classmanagement.backend.domain_document.main.friend.following.entity.Following;
import com.mezon.classmanagement.backend.domain_document.main.friend.following.projection.FollowingWithUserProjection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Repository
public interface FollowingRepository extends JpaRepository<Following, Long> {

    Optional<Following> findByUser_IdAndFollowing_Id(Long userId, Long followingId);

    boolean existsByUser_IdAndFollowing_Id(Long userId, Long followingId);

    @Query(
        value = """
            SELECT
                f.id AS id,
                f.sentAt AS sentAt,
                u.id AS followingId,
                u.provider AS followingProvider,
                u.username AS followingUsername,
                u.displayName AS followingDisplayName,
                u.avatarUrl AS followingAvatarUrl,
                u.phone AS followingPhone,
                u.email AS followingEmail,
                u.school AS followingSchool,
                u.major AS followingMajor,
                u.joinedAt AS followingJoinedAt
            FROM Following f
            JOIN f.following u
            WHERE f.user.id = :userId
            """,
        countQuery = """
            SELECT COUNT(f.id)
            FROM Following f
            WHERE f.user.id = :userId
            """
    )
    Page<FollowingWithUserProjection> findByUser_Id(@Param("userId") Long userId, Pageable pageable);

    @Query("""
        SELECT
            f.id AS id,
            f.sentAt AS sentAt,
            u.id AS followingId,
            u.provider AS followingProvider,
            u.username AS followingUsername,
            u.displayName AS followingDisplayName,
            u.avatarUrl AS followingAvatarUrl,
            u.phone AS followingPhone,
            u.email AS followingEmail,
            u.school AS followingSchool,
            u.major AS followingMajor,
            u.joinedAt AS followingJoinedAt
        FROM Following f
        JOIN f.following u
        WHERE f.user.id = :userId
        """)
    List<FollowingWithUserProjection> findByUser_Id(@Param("userId") Long userId);

    Long countByUser_Id(Long userId);

    void deleteByUser_IdAndFollowing_Id(Long userId, Long followingId);

    @Query("SELECT f.following.id FROM Following f WHERE f.user.id = :userId AND f.following.id IN :targetIds")
    Set<Long> findFollowingIdsIn(@Param("userId") Long userId, @Param("targetIds") Collection<Long> targetIds);

    @Query("SELECT f.user.id FROM Following f WHERE f.following.id = :userId AND f.user.id IN :targetIds")
    Set<Long> findFollowerIdsIn(@Param("userId") Long userId, @Param("targetIds") Collection<Long> targetIds);

}
