package com.mezon.classmanagement.backend.domain.classuser.repository;

import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.classuser.entity.ClassUser;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClassUserRepository extends JpaRepository<ClassUser, Long> {

	long countByClazz_IdAndRole(Long classId, ClassRole role);

	@Query("""
		SELECT
			classUser.id AS id,
			class.id AS classId,
			class.name AS className,
			user.id AS userId,
			user.displayName AS userDisplayName,
			user.avatarUrl AS userAvatarUrl,
			classUser.role AS role,
			classUser.permissions AS permissions,
			CASE WHEN class.owner.id = user.id THEN true ELSE false END AS isOwner,
			classUser.joinedAt AS joinedAt
		FROM ClassUser classUser
		JOIN classUser.clazz class
		JOIN classUser.user user
		WHERE class.id = :classId
		""")
	List<ClassUserDetailProjection> getClassUsers(@Param("classId") Long classId);

	@Query("""
		SELECT
			classUser.id AS id,
			class.id AS classId,
			class.name AS className,
			user.id AS userId,
			user.displayName AS userDisplayName,
			user.avatarUrl AS userAvatarUrl,
			classUser.role AS role,
			classUser.permissions AS permissions,
			CASE WHEN class.owner.id = user.id THEN true ELSE false END AS isOwner,
			classUser.joinedAt AS joinedAt
		FROM ClassUser classUser
		JOIN classUser.clazz class
		JOIN classUser.user user
		LEFT JOIN GroupUser groupUser ON groupUser.clazz.id = class.id AND groupUser.user.id = user.id
		WHERE class.id = :classId
		AND groupUser.id IS NULL
		ORDER BY user.displayName ASC
		""")
	List<ClassUserDetailProjection> getUngroupedClassUsers(@Param("classId") Long classId);

	@Query("""
		SELECT
			classUser.id AS id,
			class.id AS classId,
			class.name AS className,
			user.id AS userId,
			user.displayName AS userDisplayName,
			user.avatarUrl AS userAvatarUrl,
			classUser.role AS role,
			classUser.permissions AS permissions,
			CASE WHEN class.owner.id = user.id THEN true ELSE false END AS isOwner,
			classUser.joinedAt AS joinedAt
		FROM ClassUser classUser
		JOIN classUser.clazz class
		JOIN classUser.user user
		JOIN GroupUser groupUser ON groupUser.clazz.id = class.id AND groupUser.user.id = user.id
		WHERE class.id = :classId
		AND (groupUser.desk IS NULL OR groupUser.deskPosition IS NULL)
		ORDER BY user.displayName ASC
		""")
	List<ClassUserDetailProjection> getUnseatedClassUsers(@Param("classId") Long classId);

	@Query("""
		SELECT
			classUser.id AS id,
			class.id AS classId,
			class.name AS className,
			user.id AS userId,
			user.displayName AS userDisplayName,
			user.avatarUrl AS userAvatarUrl,
			classUser.role AS role,
			classUser.permissions AS permissions,
			CASE WHEN class.owner.id = user.id THEN true ELSE false END AS isOwner,
			classUser.joinedAt AS joinedAt
		FROM ClassUser classUser
		JOIN classUser.clazz class
		JOIN classUser.user user
		WHERE class.id = :classId
		""")
	List<ClassUserDetailProjection> findByClazz_Id(@Param("classId") Long classId);

	@Query("""
		SELECT
			cu.role AS role,
			cu.permissions AS permissions
		FROM ClassUser cu
		WHERE cu.clazz.id = :classId
			AND cu.user.id = :userId
		""")
	Optional<ClassUserAccessProjection> findAccessByClazz_IdAndUser_Id(
			@Param("classId") Long classId,
			@Param("userId") Long userId
	);

	Optional<ClassUser> findByClazz_IdAndUser_Id(Long classId, Long userId);

	boolean existsByClazz_IdAndUser_Id(Long classId, Long userId);

	long countByClazz_Id(Long classId);

	long countByUser_Id(Long userId);
}
