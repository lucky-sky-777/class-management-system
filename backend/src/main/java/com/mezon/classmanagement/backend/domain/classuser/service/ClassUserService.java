package com.mezon.classmanagement.backend.domain.classuser.service;

import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.repository.ClassUserRequestRepository;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.entity.ClassUserRequest;
import java.time.Instant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.annotation.RequireClassSecurity;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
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
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
	ClassUserRequestRepository requestRepository;

	// All membership transitions take this lock before reading members or pending requests.
	@Transactional
	public Class lockClass(Long classId) {
		return classRepository.findLockedById(classId)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, "Class not found"));
	}

	private void ensureRemovable(Class clazz, ClassUser member) {
		if (clazz.getOwner().getId().equals(member.getUser().getId())
				|| (isAdmin(member) && classUserRepository.countByClazz_IdAndRole(clazz.getId(), ClassRole.CLASS_ADMIN) <= 1)) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, "Cannot remove owner or last administrator");
		}
	}

	/**
	 * Mapper
	 */

	ClassUserMapper classUserMapper;

	@RequireClassSecurity
	@Transactional
	public ClassUserResponseDto createClassUser(Long classId, CreateClassUserRequestDto request, ClassRole role) {
		Class clazz = lockClass(classId);
		throwIfExistsByClassIdAndUserId(classId, request.getUserId());

		for (ClassUserRequest pending : requestRepository.findAllByClazz_IdAndCreator_IdAndStatus(
				classId, request.getUserId(), ClassUserRequest.Status.PENDING)) {
			pending.setStatus(ClassUserRequest.Status.APPROVED);
			pending.setActedAt(Instant.now());
		}

		User user = User.builder()
				.id(request.getUserId())
				.build();

		ClassUser newClassUser = ClassUser.builder()
				.clazz(clazz)
				.user(user)
				.role(role)
				.build();

		ClassUser responseClassUser = save(newClassUser);

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	@RequireClassSecurity
	@Transactional
	public ClassUserResponseDto updateClassUserRoleAndPermission(Long classId, Long userId, UpdateClassUserRoleAndPermissionRequestDto request) {
		Class clazz = lockClass(classId);
		ClassUser currentClassUser = findByClassIdAndUserIdOrThrow(classId, userId);
		if (request.getRole() != null && request.getRole() != ClassRole.CLASS_ADMIN) {
			ensureRemovable(clazz, currentClassUser);
		}

		classUserMapper.updateClassUserFromRoleAndPermissionRequestDto(request, currentClassUser);

		ClassUser responseClassUser = save(currentClassUser);

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	@RequireClassSecurity
	@Transactional
	public ClassUserResponseDto updateClassUserRole(Long classId, Long userId, UpdateClassUserRoleRequestDto request) {
		Class clazz = lockClass(classId);
		ClassUser currentClassUser = findByClassIdAndUserIdOrThrow(classId, userId);
		if (request.getRole() != null && request.getRole() != ClassRole.CLASS_ADMIN) {
			ensureRemovable(clazz, currentClassUser);
		}

		classUserMapper.updateClassUserFromRoleRequestDto(request, currentClassUser);

		ClassUser responseClassUser = save(currentClassUser);

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	@RequireClassSecurity
	@Transactional
	public ClassUserResponseDto updateClassUserPermissions(Long classId, Long userId, UpdateClassUserPermissionsRequestDto request) {
		lockClass(classId);
		ClassUser currentClassUser = findByClassIdAndUserIdOrThrow(classId, userId);

		classUserMapper.updateClassUserFromPermissionsRequestDto(request, currentClassUser);

		ClassUser responseClassUser = save(currentClassUser);

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	@RequireClassSecurity
	@Transactional
	public ClassUserIdResponseDto deleteClassUser(Long classId, Long userId) {
		Class clazz = lockClass(classId);
		ClassUser currentClassUser = findByClassIdAndUserIdOrThrow(classId, userId);
		ensureRemovable(clazz, currentClassUser);
		classUserRepository.delete(currentClassUser);

		return ClassUserIdResponseDto.builder()
				.classUserId(currentClassUser.getId())
				.build();
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
	public List<ClassUserDetailProjection> getClassUsers(Long classId) {

		return classUserRepository.getClassUsers(classId);
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
	public List<ClassUserDetailProjection> getUngroupedClassUsers(Long classId) {

		return classUserRepository.getUngroupedClassUsers(classId);
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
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
	public void leave(Long classId, Long userId) {
		Class clazz = lockClass(classId);
		ClassUser member = findByClassIdAndUserIdOrThrow(classId, userId);
		if (!isMember(member)) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, "Only members can leave a class");
		}
		ensureRemovable(clazz, member);
		classUserRepository.delete(member);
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
	public ClassUserAccessProjection findAccessByClassIdAndUserIdOrThrow(Long classId, Long userId) {
		return classUserRepository
				.findAccessByClazz_IdAndUser_Id(classId, userId)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, "Class user not found"));
	}

	@Transactional(readOnly = true)
	public ClassUser findByClassIdAndUserIdOrThrow(Long classId, Long userId) {
		return classUserRepository
				.findByClazz_IdAndUser_Id(classId, userId)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, "Class user not found"));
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
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, "Class user exists");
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

	public boolean isAdmin(ClassUserAccessProjection classUser) {
		return ClassRole.CLASS_ADMIN.name().equals(classUser.getRole().name());
	}

	public boolean isMember(ClassUser classUser) {
		return ClassRole.CLASS_MEMBER.name().equals(classUser.getRole().name());
	}

	public boolean isMember(ClassUserAccessProjection classUser) {
		return ClassRole.CLASS_MEMBER.name().equals(classUser.getRole().name());
	}

	public boolean hasPermission(ClassUser classUser, ClassPermission classPermission) {
		return classUser.getPermissions() != null && classUser.getPermissions().contains(classPermission);
	}

	public boolean hasPermission(ClassUserAccessProjection classUser, ClassPermission classPermission) {
		return classUser.getPermissions() != null && classUser.getPermissions().contains(classPermission);
	}

}