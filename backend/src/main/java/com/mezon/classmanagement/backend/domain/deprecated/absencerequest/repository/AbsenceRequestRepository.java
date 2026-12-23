package com.mezon.classmanagement.backend.domain.deprecated.absencerequest.repository;

import com.mezon.classmanagement.backend.domain.deprecated.absencerequest.entity.AbsenceRequest;
import com.mezon.classmanagement.backend.domain.deprecated.absencerequest.projection.AbsenceRequestDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AbsenceRequestRepository extends JpaRepository<AbsenceRequest, Long> {

    boolean existsByClazz_IdAndCreator_IdAndStatus(Long classId, Long creatorUserId, AbsenceRequest.Status status);

    List<AbsenceRequest> findByClazz_IdAndId(Long classId, Long absenceRequestId);
    List<AbsenceRequest> findByClazz_IdAndCreator_IdAndId(Long classId, Long creatorUserId, Long absenceRequestId);

    @Query("""
    SELECT
        absenceRequest.id AS id,
        class.id AS classId,
        absenceRequest.reason AS reason,
        absenceRequest.from AS from,
        absenceRequest.to AS to,
        absenceRequest.proofUrl AS proofUrl,
        creator.id AS creatorUserId,
        creator.displayName AS creatorUserDisplayName,
        creator.avatarUrl AS creatorUserAvatarUrl,
        absenceRequest.createdAt AS createdAt,
        absenceRequest.status AS status,
        actor.id AS actorUserId,
        actor.displayName AS actorUserDisplayName,
        actor.avatarUrl AS actorUserAvatarUrl,
        absenceRequest.actedAt AS actedAt
    FROM AbsenceRequest absenceRequest
    JOIN absenceRequest.clazz class
    LEFT JOIN absenceRequest.creator creator
    LEFT JOIN absenceRequest.actor actor
    WHERE class.id = :classId
    ORDER BY absenceRequest.createdAt DESC
    """)
    List<AbsenceRequestDetailProjection> getByClazz_IdOrderByCreatedAtDesc(@Param("classId") Long classId);

    @Query("""
    SELECT
        absenceRequest.id AS id,
        class.id AS classId,
        absenceRequest.reason AS reason,
        absenceRequest.from AS from,
        absenceRequest.to AS to,
        absenceRequest.proofUrl AS proofUrl,
        creator.id AS creatorUserId,
        creator.displayName AS creatorUserDisplayName,
        creator.avatarUrl AS creatorUserAvatarUrl,
        absenceRequest.createdAt AS createdAt,
        absenceRequest.status AS status,
        actor.id AS actorUserId,
        actor.displayName AS actorUserDisplayName,
        actor.avatarUrl AS actorUserAvatarUrl,
        absenceRequest.actedAt AS actedAt
    FROM AbsenceRequest absenceRequest
    JOIN absenceRequest.clazz class
    LEFT JOIN absenceRequest.creator creator
    LEFT JOIN absenceRequest.actor actor
    WHERE creator.id = :creatorUserId AND (class.id = :classId OR (
        :classId IS NULL AND EXISTS (
            SELECT cu.id FROM ClassUser cu WHERE cu.clazz.id = class.id AND cu.user.id = :creatorUserId
        )
    ))
    ORDER BY absenceRequest.createdAt DESC
    """)
    List<AbsenceRequestDetailProjection> getByClazz_IdAndCreator_IdOrderByCreatedAtDesc(
            @Param("classId") Long classId,
            @Param("creatorUserId") Long creatorUserId
    );

}
