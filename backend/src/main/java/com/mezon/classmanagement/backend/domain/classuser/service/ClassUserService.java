package com.mezon.classmanagement.backend.domain.classuser.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.ClassExceptionMessage;
import com.mezon.classmanagement.backend.common.security.annotation.RequireClassSecurity;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.entity.ClassUserRequest;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.repository.ClassUserRequestRepository;
import com.mezon.classmanagement.backend.domain.classuser.dto.ClassUserIdResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.ClassUserResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.CreateClassUserRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserPermissionsRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserRoleAndPermissionRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserRoleRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.entity.ClassUser;
import com.mezon.classmanagement.backend.domain.classuser.mapper.ClassUserMapper;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserDetailProjection;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.security.access.prepost.PreAuthorize;

import java.time.Instant;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class ClassUserService {

	/**
	 * Repository
	 */

	ClassUserRepository classUserRepository;
	ClassRepository classRepository;
	ClassUserRequestRepository classUserRequestRepository;

	// All membership transitions take this lock before reading members or pending requests.
	@Transactional
	public Class lockClass(Long classId) {
		return classRepository.findLockedById(classId)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.CLASS_NOT_FOUND));
	}

	private void ensureRemovable(Class clazz, ClassUser classUser) {
		if (clazz.getOwner().getId().equals(classUser.getUser().getId())
				|| (isAdmin(classUser) && classUserRepository.countByClazz_IdAndRole(clazz.getId(), ClassRole.CLASS_ADMIN) <= 1)) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, ClassExceptionMessage.CANNOT_REMOVE_ADMIN);
		}
	}

	/**
	 * Mapper
	 */

	ClassUserMapper classUserMapper;

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.canAddMember(#classId, #createClassUserRequestDto.userId, #classRole)")
	public ClassUserResponseDto createClassUser(Long classId, CreateClassUserRequestDto createClassUserRequestDto, ClassRole classRole) {
		Class clazz = lockClass(classId);
		throwIfExistsByClassIdAndUserId(classId, createClassUserRequestDto.getUserId());

		for (ClassUserRequest classUserRequest : classUserRequestRepository.findAllByClazz_IdAndCreator_IdAndStatus(
				classId, createClassUserRequestDto.getUserId(), ClassUserRequest.Status.PENDING)) {
			classUserRequest.setStatus(ClassUserRequest.Status.APPROVED);
			classUserRequest.setActedAt(Instant.now());
		}

		User user = User.builder()
				.id(createClassUserRequestDto.getUserId())
				.build();

		ClassUser classUser = ClassUser.builder()
				.clazz(clazz)
				.user(user)
				.role(classRole)
				.build();

		ClassUser responseClassUser = save(classUser);

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
	public ClassUserResponseDto updateClassUserRoleAndPermission(Long classId, Long userId, UpdateClassUserRoleAndPermissionRequestDto updateClassUserRoleAndPermissionRequestDto) {
		Class clazz = lockClass(classId);
		ClassUser classUser = findByClassIdAndUserIdOrThrow(classId, userId);
		if (updateClassUserRoleAndPermissionRequestDto.getRole() != null && updateClassUserRoleAndPermissionRequestDto.getRole() != ClassRole.CLASS_ADMIN) {
			ensureRemovable(clazz, classUser);
		}

		classUserMapper.updateClassUserFromRoleAndPermissionRequestDto(updateClassUserRoleAndPermissionRequestDto, classUser);

		ClassUser responseClassUser = save(classUser);

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
	public ClassUserResponseDto updateClassUserRole(Long classId, Long userId, UpdateClassUserRoleRequestDto updateClassUserRoleRequestDto) {
		Class clazz = lockClass(classId);
		ClassUser classUser = findByClassIdAndUserIdOrThrow(classId, userId);
		if (updateClassUserRoleRequestDto.getRole() != null && updateClassUserRoleRequestDto.getRole() != ClassRole.CLASS_ADMIN) {
			ensureRemovable(clazz, classUser);
		}

		classUserMapper.updateClassUserFromRoleRequestDto(updateClassUserRoleRequestDto, classUser);

		ClassUser responseClassUser = save(classUser);

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
	public ClassUserResponseDto updateClassUserPermissions(Long classId, Long userId, UpdateClassUserPermissionsRequestDto updateClassUserPermissionsRequestDto) {
		lockClass(classId);
		ClassUser classUser = findByClassIdAndUserIdOrThrow(classId, userId);

		classUserMapper.updateClassUserFromPermissionsRequestDto(updateClassUserPermissionsRequestDto, classUser);

		ClassUser responseClassUser = save(classUser);

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.canRemoveMember(#classId, #userId)")
	public ClassUserIdResponseDto deleteClassUser(Long classId, Long userId) {
		Class clazz = lockClass(classId);
		ClassUser classUser = findByClassIdAndUserIdOrThrow(classId, userId);
		ensureRemovable(clazz, classUser);
		classUserRepository.delete(classUser);

		return ClassUserIdResponseDto.builder()
				.classUserId(classUser.getId())
				.build();
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	public List<ClassUserDetailProjection> getClassUsers(Long classId) {

		return classUserRepository.getClassUsers(classId);
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	public List<ClassUserDetailProjection> getUngroupedClassUsers(Long classId) {

		return classUserRepository.getUngroupedClassUsers(classId);
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	public List<ClassUserDetailProjection> getUnseatedClassUsers(Long classId) {

		return classUserRepository.getUnseatedClassUsers(classId);
	}

	/**
	 * Action
	 */

	@Transactional
	public ClassUser save(ClassUser classUser) {
		return classUserRepository.save(classUser);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#userId) and @ClassSecurity.exceptAdmin(#classId)")
	public void leave(Long classId, Long userId) {
		Class clazz = lockClass(classId);
		ClassUser classUser = findByClassIdAndUserIdOrThrow(classId, userId);
		if (!isMember(classUser)) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, ClassExceptionMessage.MEMBERSHIP_REQUIRED);
		}
		ensureRemovable(clazz, classUser);
		classUserRepository.delete(classUser);
	}

	/**
	 * Find
	 */

	@Transactional(readOnly = true)
	public List<ClassUserDetailProjection> findByClassId(Long classId) {
		return classUserRepository
				.findByClazz_Id(classId);
	}

	@Transactional(readOnly = true)
	public ClassUserAccessProjection findAccessByClassIdAndUserId(Long classId, Long userId) {
		return classUserRepository.findAccessByClazz_IdAndUser_Id(classId, userId).orElse(null);
	}

	@Transactional(readOnly = true)
	public ClassUserAccessProjection findAccessByClassIdAndUserIdOrThrow(Long classId, Long userId) {
		return classUserRepository
				.findAccessByClazz_IdAndUser_Id(classId, userId)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.USER_NOT_FOUND));
	}

	@Transactional(readOnly = true)
	public ClassUser findByClassIdAndUserIdOrThrow(Long classId, Long userId) {
		return classUserRepository
				.findByClazz_IdAndUser_Id(classId, userId)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.USER_NOT_FOUND));
	}

	/**
	 * Exists
	 */

	@Transactional(readOnly = true)
	public boolean existsByClassIdAndUserId(Long classId, Long userId) {
		return classUserRepository.existsByClazz_IdAndUser_Id(classId, userId);
	}

	@Transactional(readOnly = true)
	public void throwIfExistsByClassIdAndUserId(Long classId, Long userId) {
		if (existsByClassIdAndUserId(classId, userId)) {
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, ClassExceptionMessage.USER_EXISTS);
		}
	}

	/**
	 * Count
	 */

	@Transactional(readOnly = true)
	public long countByClassId(Long classId) {
		return classUserRepository
				.countByClazz_Id(classId);
	}

	/**
	 * Validate
	 */

	public boolean isAdmin(ClassUser classUser) {
		return ClassRole.CLASS_ADMIN.name().equals(classUser.getRole().name());
	}

	public boolean isAdmin(ClassUserAccessProjection classUserAccessProjection) {
		return classUserAccessProjection != null && classUserAccessProjection.getRole() == ClassRole.CLASS_ADMIN;
	}

	public boolean isMember(ClassUser classUser) {
		return ClassRole.CLASS_MEMBER.name().equals(classUser.getRole().name());
	}

	public boolean isMember(ClassUserAccessProjection classUserAccessProjection) {
		return classUserAccessProjection != null && classUserAccessProjection.getRole() == ClassRole.CLASS_MEMBER;
	}

	public boolean hasPermission(ClassUser classUser, ClassPermission classPermission) {
		return classUser.getPermissions() != null && classUser.getPermissions().contains(classPermission);
	}

	public boolean hasPermission(ClassUserAccessProjection classUserAccessProjection, ClassPermission classPermission) {
		return classUserAccessProjection.getPermissions() != null && classUserAccessProjection.getPermissions().contains(classPermission);
	}

}