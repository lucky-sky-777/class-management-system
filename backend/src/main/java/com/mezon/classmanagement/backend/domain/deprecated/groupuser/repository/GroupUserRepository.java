package com.mezon.classmanagement.backend.domain.deprecated.groupuser.repository;

import com.mezon.classmanagement.backend.domain.deprecated.groupuser.entity.GroupUser;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.projection.GroupUserDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GroupUserRepository extends JpaRepository<GroupUser, Long> {

	@Query("""
		SELECT gu.group.id FROM GroupUser gu
		WHERE gu.clazz.id = :classId AND gu.group.clazz.id = :classId
			AND gu.user.id = :userId AND gu.role = :role
		""")
	List<Long> findGroupIds(@Param("classId") Long classId, @Param("userId") Long userId,
							@Param("role") GroupUser.Role role);

	boolean existsByClazz_IdAndGroup_IdAndUser_Id(Long classId, Long groupId, Long userId);
	boolean existsByClazz_IdAndGroup_IdAndDeskAndDeskPosition(Long classId, Long groupId, Short desk, Short deskPosition);

	Optional<GroupUser> findByClazz_IdAndUser_Id(Long classId, Long userId);
	Optional<GroupUser> findByClazz_IdAndGroup_IdAndUser_Id(Long classId, Long groupId, Long userId);
	Optional<GroupUser> findByClazz_IdAndGroup_IdAndDeskAndDeskPosition(Long classId, Long groupId, Short desk, Short deskPosition);

	@Query("""
	SELECT
		groupUser.id AS id,
		clazz.id AS classId,
		group.id AS groupId,
		group.name AS groupName,
		user.id AS userId,
		user.displayName AS userDisplayName,
		user.avatarUrl AS userAvatarUrl,
		groupUser.role AS role,
		groupUser.desk AS desk,
		groupUser.deskPosition AS deskPosition,
		groupUser.attendanceStatus AS attendanceStatus,
		groupUser.joinedAt AS joinedAt
	FROM GroupUser groupUser
	JOIN groupUser.clazz clazz
	JOIN groupUser.group group
	JOIN groupUser.user user
	WHERE clazz.id = :classId AND group.id = :groupId
	""")
	List<GroupUserDetailProjection> findByClazz_IdAndGroup_Id(
			@Param("classId") Long classId,
			@Param("groupId") Long groupId
	);

	List<GroupUser> findByClazz_IdOrderByGroup_IdAscDeskAscDeskPositionAsc(Long classId);

	@Query("""
	SELECT
		groupUser.id AS id,
		clazz.id AS classId,
		group.id AS groupId,
		group.name AS groupName,
		user.id AS userId,
		user.displayName AS userDisplayName,
		user.avatarUrl AS userAvatarUrl,
		groupUser.role AS role,
		groupUser.desk AS desk,
		groupUser.deskPosition AS deskPosition,
		groupUser.attendanceStatus AS attendanceStatus,
		groupUser.joinedAt AS joinedAt
	FROM GroupUser groupUser
	JOIN groupUser.clazz clazz
	JOIN groupUser.group group
	JOIN groupUser.user user
	WHERE clazz.id = :classId
	AND groupUser.desk IS NOT NULL
	AND groupUser.deskPosition IS NOT NULL
	ORDER BY group.id ASC, groupUser.desk ASC, groupUser.deskPosition ASC
	""")
	List<GroupUserDetailProjection> getByClazz_IdOrderByGroup_IdAscDeskAscDeskPositionAsc(@Param("classId") Long classId);

	@Query("""
	SELECT
		groupUser.id AS id,
		clazz.id AS classId,
		group.id AS groupId,
		group.name AS groupName,
		user.id AS userId,
		user.displayName AS userDisplayName,
		user.avatarUrl AS userAvatarUrl,
		groupUser.role AS role,
		groupUser.desk AS desk,
		groupUser.deskPosition AS deskPosition,
		groupUser.attendanceStatus AS attendanceStatus,
		groupUser.joinedAt AS joinedAt
	FROM GroupUser groupUser
	JOIN groupUser.clazz clazz
	JOIN groupUser.group group
	JOIN groupUser.user user
	WHERE clazz.id = :classId AND group.id = :groupId
	ORDER BY group.id ASC, user.displayName ASC
	""")
	List<GroupUserDetailProjection> getByClazz_IdAndGroup_IdOrderByGroup_IdAscUser_DisplayNameAsc(
			@Param("classId") Long classId,
			@Param("groupId") Long groupId
	);
}
