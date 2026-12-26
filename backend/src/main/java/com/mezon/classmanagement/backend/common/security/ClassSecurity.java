package com.mezon.classmanagement.backend.common.security;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.DirectoryExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassIdAndPrivacyProjection;
import com.mezon.classmanagement.backend.domain.clazz.service.ClassService;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectoryAccessProjection;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain.directory.repository.DirectoryRepository;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentCreatorProjection;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@SuppressWarnings(value = {
		WarningConstant.UNUSED,
		WarningConstant.SPELL_CHECKING_INSPECTION,
		WarningConstant.BOOLEAN_METHOD_IS_ALWAYS_INVERTED
})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component("ClassSecurity")
public class ClassSecurity {

	AuthService authService;
	JwtService jwtService;

	ClassService classService;
	UserService userService;
	ClassUserService classUserService;
	DirectoryRepository directoryRepository;
	DocumentRepository documentRepository;

	public boolean ownerOnly(Long classId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		Long ownerId = classService.findOwnerIdById(classId);
		if (ownerId == null || !userId.equals(ownerId)) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.OWNER_ONLY);
		}

		return true;
	}

	public boolean canUpdateClass(Long classId, Class.Privacy requestedPrivacy) {
		adminOnly(classId);
		if (requestedPrivacy != null
				&& requestedPrivacy != classService.findPrivacyByIdOrThrow(classId).getPrivacy()) {
			return ownerOnly(classId);
		}
		return true;
	}

	public boolean canManageAuthority(Long classId, Long targetUserId, ClassRole requestedRole) {
		adminOnly(classId);
		Long actor = jwtService.extractUserIdFromAuthentication(authService.getAuthentication());
		if (targetUserId == null || targetUserId.equals(actor)) {
			return false;
		}
		var target = classUserService.findAccessByClassIdAndUserId(classId, targetUserId);
		if (!ClassAccessPolicy.active(target)) {
			return false;
		}
		if (requestedRole == ClassRole.CLASS_ADMIN) {
			return ownerOnly(classId);
		}
		if (classUserService.isAdmin(target)) {
			return ownerOnly(classId);
		}
		return true;
	}

	public boolean adminOnly(Long classId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		var access = classUserService.findAccessByClassIdAndUserId(classId, userId);
		if (access == null || !classUserService.isAdmin(access)) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.ADMIN_ONLY);
		}

		return true;
	}

	public boolean exceptAdmin(Long classId) {
		Long userId = jwtService.extractUserIdFromAuthentication(authService.getAuthentication());
		ClassUserAccessProjection classUserAccessProjection = classUserService.findAccessByClassIdAndUserIdOrThrow(classId, userId);
		return classUserService.isMember(classUserAccessProjection);
	}

	public boolean canRemoveMember(Long classId, Long userId) {
		manageMember(classId);
		Long actor = jwtService.extractUserIdFromAuthentication(authService.getAuthentication());
		var target = classUserService.findAccessByClassIdAndUserId(classId, userId);
		if (target == null) {
			return false;
		}
		if (!classUserService.isMember(target)) {
			return ownerOnly(classId);
		}
		if (actor.equals(userId) || ClassAccessPolicy.hasAnyDelegatedPermission(target)) {
			return adminOnly(classId);
		}
		return true;
	}

	public boolean canAddMember(Long classId, Long targetId, ClassRole role) {
		if (role == ClassRole.CLASS_ADMIN) {
			return ownerOnly(classId);
		}
		if (role != ClassRole.CLASS_MEMBER || targetId == null) {
			return false;
		}
		Long actor = jwtService.extractUserIdFromAuthentication(authService.getAuthentication());
		if (targetId.equals(actor)) {
			return classService.findPrivacyByIdOrThrow(classId).getPrivacy() == Class.Privacy.PUBLIC;
		}
		return manageMember(classId);
	}

	public boolean manageMember(Long classId) {
		if (!hasClassAccess(classId, ClassPermission.MANAGE_MEMBER)) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.PERMISSION_REQUIRED.formatted(ClassPermission.MANAGE_MEMBER.getLabel()));
		}

		return true;
	}

	public boolean manageDirectory(Long classId) {
		if (!hasClassAccess(classId, ClassPermission.MANAGE_DIRECTORY)) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.PERMISSION_REQUIRED.formatted(ClassPermission.MANAGE_DIRECTORY.getLabel()));
		}

		return true;
	}

	public boolean manageDirectoryItem(
			Long classId,
			Long directoryId
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		DirectoryAccessProjection directoryAccessProjection = directoryRepository.findAccessByClazz_IdAndId(classId, directoryId).orElse(null);
		if (directoryAccessProjection == null) {
			return false;
		}
		if (classId == null) {
			return false;
		}
		return canManageClassItem(classId, userId, directoryAccessProjection.getCreatorUserId(), ClassPermission.MANAGE_DIRECTORY);
	}

	public boolean manageDocument(Long classId) {
		if (!hasClassAccess(classId, ClassPermission.MANAGE_DOCUMENT)) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.PERMISSION_REQUIRED.formatted(ClassPermission.MANAGE_DOCUMENT.getLabel()));
		}

		return true;
	}

	public void requireDocumentWrite(Long documentId, boolean readable) {
		Long classId = documentRepository.findClassByDocumentId(documentId).map(IdProjection::getId)
				.orElseThrow(() -> new AccessDeniedException(AuthenticationExceptionMessage.DOCUMENT_ACCESS_DENIED));
		classUserService.lockClass(classId);
		if (!documentRepository.belongsToClass(documentId, classId) || !manageDocumentById(documentId)
				|| (readable && !canViewDocument(documentId))) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.DOCUMENT_ACCESS_DENIED);
		}
	}

	public boolean manageDocumentById(Long documentId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		DocumentCreatorProjection documentCreatorProjection = documentRepository.findCreatorById(documentId).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						DocumentExceptionMessage.DOCUMENT_NOT_EXISTS
				)
		);

		Long classId = documentRepository.findClassByDocumentId(documentId).map(IdProjection::getId).orElse(null);
		if (classId == null) {
			return false;
		}
		return canManageClassItem(classId, userId, documentCreatorProjection.getCreatorUserId(), ClassPermission.MANAGE_DOCUMENT);
	}

	private boolean canManageClassItem(Long classId, Long actorId, Long creatorId, ClassPermission permission) {
		var access = classUserService.findAccessByClassIdAndUserId(classId, actorId);
		if (ClassAccessPolicy.isAdmin(access) || actorId.equals(creatorId)) {
			return ClassAccessPolicy.canManageItem(access, actorId, creatorId, false, permission);
		}
		var creatorAccess = creatorId == null ? null : classUserService.findAccessByClassIdAndUserId(classId, creatorId);
		Long ownerId = classService.findOwnerIdById(classId);
		return ClassAccessPolicy.canManageItem(access, actorId, creatorId, creatorAccess, ownerId, permission);
	}

	public boolean canViewClass(Long classId) {
		ClassIdAndPrivacyProjection classIdAndPrivacyProjection = classService.findPrivacyByIdOrThrow(classId);
		if (classIdAndPrivacyProjection.getPrivacy() == Class.Privacy.PUBLIC) {
			return true;
		}

		return everyoneInClass(classId);
	}

	public boolean canUseChat(RagChat.Scope scope, Long classId, Long documentId) {
		return scope != null && switch (scope) {
			case GLOBAL -> classId == null && documentId == null;
			case CLASS -> classId != null && classId > 0 && documentId == null && canViewClass(classId);
			case DOCUMENT -> documentId != null && documentId > 0 && canViewDocumentInClass(classId, documentId);
		};
	}

	public boolean canSearch(Long classId, Long directoryId, Long documentId) {
		if (classId != null && (classId <= 0 || !canViewClass(classId))) {
			return false;
		}
		if (directoryId != null && !(classId == null ? canViewDirectory(directoryId) : directoryInClass(classId, directoryId))) {
			return false;
		}
		return documentId == null || (classId == null ? canViewDocument(documentId) : canViewDocumentInClass(classId, documentId));
	}

	public boolean canViewDirectory(Long directoryId) {
		DirectorySlugProjection directorySlugProjection = directoryRepository.findSlugById(directoryId).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						DirectoryExceptionMessage.DIRECTORY_NOT_EXISTS
				)
		);

		return canViewClass(directorySlugProjection.getClassId());
	}

	public boolean canViewDocumentInClass(Long classId, Long documentId) {
		if (classId == null || classId < 0) {
			return false;
		}
		// The document viewer uses zero when it has no class context.
		return canViewDocument(documentId) && (classId == 0
				|| (canViewClass(classId) && documentRepository.belongsToClass(documentId, classId)));
	}

	public boolean directoryInClass(Long classId, Long directoryId) {
		return directoryRepository.findAccessByClazz_IdAndId(classId, directoryId).isPresent();
	}

	public boolean canViewDocument(Long documentId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		if (!documentRepository.isPublicOrInAnyClassJoinedByUser(documentId, userId)) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.DOCUMENT_ACCESS_DENIED);
		}

		return true;
	}

	public boolean everyoneInClass(Long classId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		if (!classUserService.existsByClassIdAndUserId(classId, userId)) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.CLASS_MEMBERS_ONLY);
		}

		return true;
	}

	/**
	 * Private
	 */

	private boolean hasClassAccess(
			Long classId,
			ClassPermission classPermission
	) {
		classService.throwIfNotExistsById(classId);

		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		userService.throwIfNotExistsById(userId);

		return ClassAccessPolicy.grants(classUserService.findAccessByClassIdAndUserId(classId, userId), classPermission);
	}

}
