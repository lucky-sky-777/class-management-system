package com.mezon.classmanagement.backend.domain.classuser.service;

import com.mezon.classmanagement.backend.common.security.AdministrationAudit;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.common.security.TokenSecurity;
import org.springframework.security.access.AccessDeniedException;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.ClassExceptionMessage;
import com.mezon.classmanagement.backend.common.security.annotation.RequireClassSecurity;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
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
	UserRepository userRepository;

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
	@PreAuthorize("@ClassSecurity.canAddMember(#classId, #createClassUserRequestDto?.userId, #classRole)")
	public ClassUserResponseDto createClassUser(Long classId, CreateClassUserRequestDto createClassUserRequestDto, ClassRole classRole) {
		return createClassUser(classId, createClassUserRequestDto, classRole, TokenSecurity.requireActor());
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.canAddMember(#classId, #createClassUserRequestDto?.userId, #classRole)")
	public ClassUserResponseDto createClassUser(
			Long classId,
			CreateClassUserRequestDto createClassUserRequestDto,
			ClassRole classRole,
			Long actorUserId
	) {
		if (createClassUserRequestDto == null || createClassUserRequestDto.getUserId() == null) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.USER_NOT_FOUND);
		}
		Long targetUserId = createClassUserRequestDto.getUserId();
		TokenSecurity.requireSelf(actorUserId);
		Class clazz = lockClass(classId);
		boolean isSelfJoin = actorUserId.equals(targetUserId);
		if (isSelfJoin) {
			if (classRole != ClassRole.CLASS_MEMBER || clazz.getPrivacy() != Class.Privacy.PUBLIC) {
				throw new AccessDeniedException(AuthenticationExceptionMessage.UNAUTHORIZED);
			}
		} else {
			requireMemberManager(classId, actorUserId);
			if (classRole != ClassRole.CLASS_MEMBER
					&& (classRole != ClassRole.CLASS_ADMIN || !actorUserId.equals(clazz.getOwner().getId()))) {
				throw new AccessDeniedException(AuthenticationExceptionMessage.OWNER_ONLY);
			}
		}

		User.Status targetStatus = userRepository.findStatusById(targetUserId)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.USER_NOT_FOUND));
		if (targetStatus == User.Status.BANNED) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, ClassExceptionMessage.CANNOT_ADD_BANNED_USER);
		}

		throwIfExistsByClassIdAndUserId(classId, targetUserId);

		List<ClassUserRequest> pendingRequests = classUserRequestRepository.findAllByClazz_IdAndCreator_IdAndStatus(
				classId, targetUserId, ClassUserRequest.Status.PENDING);
		if (!isSelfJoin && pendingRequests.isEmpty()) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, ClassExceptionMessage.JOIN_REQUEST_REQUIRED);
		}

		Instant now = Instant.now();
		for (ClassUserRequest classUserRequest : pendingRequests) {
			classUserRequest.setStatus(ClassUserRequest.Status.APPROVED);
			classUserRequest.setActor(User.create(actorUserId));
			classUserRequest.setActedAt(now);
		}

		User user = User.builder()
				.id(targetUserId)
				.build();

		ClassUser classUser = ClassUser.builder()
				.clazz(clazz)
				.user(user)
				.role(classRole)
				.build();

		ClassUser responseClassUser = save(classUser);
		AdministrationAudit.record("member.add", classId, targetUserId, classRole.name());

		return classUserMapper.toClassUserResponseDto(responseClassUser);
	}

	// Call after lockClass in the same transaction to see committed role changes.
	public ClassUserAccessProjection requireMemberManager(Long classId, Long actor) {
		TokenSecurity.requireSelf(actor);
		var access = findAccessByClassIdAndUserId(classId, actor);
		if (!ClassAccessPolicy.grants(access, ClassPermission.MANAGE_MEMBER)) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.PERMISSION_REQUIRED
					.formatted(ClassPermission.MANAGE_MEMBER.getLabel()));
		}
		return access;
	}

	// Re-read privileges under the membership lock, after any competing role change.
	private ClassUser authorityTarget(Long classId, Long userId, ClassRole requestedRole) {
		Long actor = TokenSecurity.requireActor();
		Class clazz = lockClass(classId);
		if (actor.equals(userId) || !ClassAccessPolicy.isAdmin(findAccessByClassIdAndUserId(classId, actor))) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.ADMIN_ONLY);
		}
		ClassUser target = findByClassIdAndUserIdOrThrow(classId, userId);
		Long owner = clazz.getOwner().getId();
		if (owner.equals(userId) || target.getRole() == null
				|| ((requestedRole == ClassRole.CLASS_ADMIN || isAdmin(target)) && !actor.equals(owner))) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.OWNER_ONLY);
		}
		if (requestedRole == ClassRole.CLASS_MEMBER) {
			ensureRemovable(clazz, target);
		}
		return target;
	}

	private ClassUserResponseDto saveAuthority(Long classId, Long userId, ClassUser target) {
		ClassUser saved = save(target);
		AdministrationAudit.record("member.authority", classId, userId, saved.getRole() + " " + saved.getPermissions());
		return classUserMapper.toClassUserResponseDto(saved);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.canManageAuthority(#classId, #userId, #updateClassUserRoleAndPermissionRequestDto?.role)")
	public ClassUserResponseDto updateClassUserRoleAndPermission(Long classId, Long userId, UpdateClassUserRoleAndPermissionRequestDto updateClassUserRoleAndPermissionRequestDto) {
		ClassUser classUser = authorityTarget(classId, userId, updateClassUserRoleAndPermissionRequestDto.getRole());

		classUserMapper.updateClassUserFromRoleAndPermissionRequestDto(updateClassUserRoleAndPermissionRequestDto, classUser);
		return saveAuthority(classId, userId, classUser);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.canManageAuthority(#classId, #userId, #updateClassUserRoleRequestDto?.role)")
	public ClassUserResponseDto updateClassUserRole(Long classId, Long userId, UpdateClassUserRoleRequestDto updateClassUserRoleRequestDto) {
		ClassUser classUser = authorityTarget(classId, userId, updateClassUserRoleRequestDto.getRole());

		classUserMapper.updateClassUserFromRoleRequestDto(updateClassUserRoleRequestDto, classUser);
		return saveAuthority(classId, userId, classUser);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.canManageAuthority(#classId, #userId, null)")
	public ClassUserResponseDto updateClassUserPermissions(Long classId, Long userId, UpdateClassUserPermissionsRequestDto updateClassUserPermissionsRequestDto) {
		ClassUser classUser = authorityTarget(classId, userId, null);

		classUserMapper.updateClassUserFromPermissionsRequestDto(updateClassUserPermissionsRequestDto, classUser);
		return saveAuthority(classId, userId, classUser);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.canRemoveMember(#classId, #userId)")
	public ClassUserIdResponseDto deleteClassUser(Long classId, Long userId) {
		Class clazz = lockClass(classId);
		Long actor = TokenSecurity.requireActor();
		var access = requireMemberManager(classId, actor);
		ClassUser classUser = findByClassIdAndUserIdOrThrow(classId, userId);
		ensureRemovable(clazz, classUser);
		if (actor.equals(userId) || classUser.getRole() == null
				|| (isAdmin(classUser) && !actor.equals(clazz.getOwner().getId()))
				|| (!ClassAccessPolicy.isAdmin(access) && classUser.getPermissions() != null
						&& !classUser.getPermissions().isEmpty())) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.UNAUTHORIZED);
		}
		classUserRepository.delete(classUser);
		AdministrationAudit.record("member.remove", classId, userId);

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
		TokenSecurity.requireSelf(userId);
		Class clazz = lockClass(classId);
		ClassUser classUser = findByClassIdAndUserIdOrThrow(classId, userId);
		if (!isMember(classUser)) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, ClassExceptionMessage.MEMBERSHIP_REQUIRED);
		}
		ensureRemovable(clazz, classUser);
		classUserRepository.delete(classUser);
		AdministrationAudit.record("member.leave", classId, userId);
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
		return classUser.getRole() == ClassRole.CLASS_ADMIN;
	}

	public boolean isAdmin(ClassUserAccessProjection classUserAccessProjection) {
		return classUserAccessProjection != null && classUserAccessProjection.getRole() == ClassRole.CLASS_ADMIN;
	}

	public boolean isMember(ClassUser classUser) {
		return classUser.getRole() == ClassRole.CLASS_MEMBER;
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
