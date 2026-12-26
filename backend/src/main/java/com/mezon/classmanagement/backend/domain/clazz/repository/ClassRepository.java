package com.mezon.classmanagement.backend.domain.clazz.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassBaseProjection;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassDetailProjection;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassIdAndPrivacyProjection;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassSuggestionCandidateProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClassRepository extends JpaRepository<Class, Long> {

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<Class> findLockedById(Long id);

	@Query("""
		SELECT
			clazz.id AS id,
			clazz.privacy AS privacy
		FROM Class clazz
		WHERE clazz.code = :code
		""")
	Optional<ClassIdAndPrivacyProjection> findByCode(@Param("code") String code);

	@Query("""
		SELECT clazz.owner.id
		FROM Class clazz
		WHERE clazz.id = :classId
		""")
	Optional<Long> findOwnerIdById(@Param("classId") Long classId);

	@Query("""
		SELECT
			clazz.id AS id,
			clazz.privacy AS privacy
		FROM Class clazz
		WHERE clazz.id = :classId
		""")
	Optional<ClassIdAndPrivacyProjection> findPrivacyById(@Param("classId") Long classId);

	@Query("""
		SELECT
			clazz.id AS id,
			clazz.owner.id AS ownerUserId,
			clazz.name AS name,
			clazz.description AS description,
			clazz.code AS code,
			clazz.avatarUrl AS avatarUrl,
			clazz.privacy AS privacy,
			clazz.externalAiEnabled AS externalAiEnabled,
			clazz.createdAt AS createdAt
		FROM Class clazz
		WHERE clazz.id = :classId
		""")
	Optional<ClassBaseProjection> findDetailById(@Param("classId") Long classId);

	@Query("""
		SELECT
			clazz.id AS id,
			owner.id AS ownerUserId,
			owner.displayName AS ownerDisplayName,
			owner.avatarUrl AS ownerAvatarUrl,
			owner.school AS ownerSchool,
			owner.major AS ownerMajor,
			clazz.name AS name,
			clazz.description AS description,
			clazz.code AS code,
			clazz.avatarUrl AS avatarUrl,
			clazz.privacy AS privacy,
			clazz.createdAt AS createdAt
		FROM Class clazz
		JOIN clazz.owner owner
		WHERE clazz.id IN :ids
		""")
	List<ClassSuggestionCandidateProjection> findSuggestionCandidatesByIdIn(@Param("ids") Collection<Long> ids);

	@Query("""
	SELECT DISTINCT
		clazz.id AS id,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.owner.id ELSE null END AS ownerUserId,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.owner.displayName ELSE null END AS ownerDisplayName,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.owner.avatarUrl ELSE null END AS ownerAvatarUrl,
		clazz.name AS name,
		clazz.description AS description,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.code ELSE null END AS code,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.avatarUrl ELSE null END AS avatarUrl,
		clazz.privacy AS privacy,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.externalAiEnabled ELSE null END AS externalAiEnabled,
		CASE
			WHEN classUser.user.id IS NOT NULL
				THEN 'JOINED'
			ELSE 'PENDING_REQUEST'
		END AS status,
		classUser.role AS myRole,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.createdAt ELSE null END AS createdAt
	FROM Class clazz
	LEFT JOIN ClassUser classUser
		ON classUser.clazz.id = clazz.id
		AND classUser.user.id = :userId
	WHERE
		classUser.id IS NOT NULL
		OR EXISTS (
			SELECT 1
			FROM ClassUserRequest request
			WHERE request.clazz.id = clazz.id
				AND request.creator.id = :userId
				AND request.status = 'PENDING'
		)
	""")
	List<ClassDetailProjection> getJoinedClasses2(@Param("userId") Long userId);

	@Query("""
	SELECT
		clazz.id AS id,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.owner.id ELSE null END AS ownerUserId,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.owner.displayName ELSE null END AS ownerDisplayName,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.owner.avatarUrl ELSE null END AS ownerAvatarUrl,
		clazz.name AS name,
		clazz.description AS description,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.code ELSE null END AS code,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.avatarUrl ELSE null END AS avatarUrl,
		clazz.privacy AS privacy,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.externalAiEnabled ELSE null END AS externalAiEnabled,
		CASE
			WHEN classUser.id IS NOT NULL
				THEN 'JOINED'
			ELSE 'PENDING_REQUEST'
		END AS status,
		classUser.role AS myRole,
		CASE WHEN classUser.id IS NOT NULL THEN clazz.createdAt ELSE null END AS createdAt
	FROM Class clazz
	LEFT JOIN ClassUser classUser
		ON classUser.clazz.id = clazz.id
		AND classUser.user.id = :userId
	LEFT JOIN ClassUserRequest request
		ON request.clazz.id = clazz.id
		AND request.creator.id = :userId
		AND request.status = 'PENDING'
	WHERE
		classUser.id IS NOT NULL
		OR request.id IS NOT NULL
	ORDER BY
		CASE
			WHEN classUser.joinedAt IS NULL THEN request.createdAt
			WHEN request.createdAt IS NULL THEN classUser.joinedAt
			WHEN classUser.joinedAt > request.createdAt THEN classUser.joinedAt
			ELSE request.createdAt
		END
	DESC
	""")
	List<ClassDetailProjection> getJoinedClasses(@Param("userId") Long userId);

}
