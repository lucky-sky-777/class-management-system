package com.mezon.classmanagement.backend.domain.classuser.classuser_request.repository;

import com.mezon.classmanagement.backend.domain.classuser.classuser_request.entity.ClassUserRequest;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.projection.ClassUserRequestDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClassUserRequestRepository extends JpaRepository<ClassUserRequest, Long> {

	List<ClassUserRequest> findAllByClazz_IdAndCreator_IdAndStatus(Long classId, Long creatorId, ClassUserRequest.Status status);

	boolean existsByClazz_IdAndCreator_IdAndStatus(Long classId, Long creatorUserId, ClassUserRequest.Status status);

	List<ClassUserRequest> findByClazz_IdAndId(Long classId, Long classUserRequestId);
	List<ClassUserRequest> findByClazz_IdAndCreator_IdAndId(Long classId, Long creatorUserId, Long classUserRequestId);

	@Query("""
	SELECT
		classUserRequest.id AS id,
		class.id AS classId,
		classUserRequest.message AS message,
		creator.id AS creatorUserId,
		creator.displayName AS creatorUserDisplayName,
		creator.avatarUrl AS creatorUserAvatarUrl,
		classUserRequest.createdAt AS createdAt,
		classUserRequest.status AS status,
		actor.id AS actorUserId,
		actor.displayName AS actorUserDisplayName,
		actor.avatarUrl AS actorUserAvatarUrl,
		classUserRequest.actedAt AS actedAt
	FROM ClassUserRequest classUserRequest
	JOIN classUserRequest.clazz class
	LEFT JOIN classUserRequest.creator creator
	LEFT JOIN classUserRequest.actor actor
	WHERE class.id = :classId
	ORDER BY classUserRequest.createdAt DESC
	""")
	List<ClassUserRequestDetailProjection> getByClazz_IdOrderByCreatedAtDesc(@Param("classId") Long classId);

	@Query("""
	SELECT
		classUserRequest.id AS id,
		class.id AS classId,
		classUserRequest.message AS message,
		creator.id AS creatorUserId,
		creator.displayName AS creatorUserDisplayName,
		creator.avatarUrl AS creatorUserAvatarUrl,
		classUserRequest.createdAt AS createdAt,
		classUserRequest.status AS status,
		actor.id AS actorUserId,
		actor.displayName AS actorUserDisplayName,
		actor.avatarUrl AS actorUserAvatarUrl,
		classUserRequest.actedAt AS actedAt
	FROM ClassUserRequest classUserRequest
	JOIN classUserRequest.clazz class
	LEFT JOIN classUserRequest.creator creator
	LEFT JOIN classUserRequest.actor actor
	WHERE creator.id = :creatorUserId AND (:classId IS NULL OR class.id = :classId)
	ORDER BY classUserRequest.createdAt DESC
	""")
	List<ClassUserRequestDetailProjection> findByCreator(@Param("creatorUserId") Long creatorUserId, @Param("classId") Long classId);

}
