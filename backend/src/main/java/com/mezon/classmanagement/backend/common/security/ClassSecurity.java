package com.mezon.classmanagement.backend.common.security;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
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

	public boolean adminOnly(Long classId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		ClassUserAccessProjection classUser = classUserService.findAccessByClassIdAndUserIdOrThrow(classId, userId);

		if (!classUserService.isAdmin(classUser)) {
			throw new AccessDeniedException("Chỉ Admin được phép làm việc này");
		}

		return true;
	}

	public boolean exceptAdmin(Long classId) {
		Long userId = jwtService.extractUserIdFromAuthentication(authService.getAuthentication());
		ClassUserAccessProjection member = classUserService.findAccessByClassIdAndUserIdOrThrow(classId, userId);
		return classUserService.isMember(member);
	}

	public boolean manageMember(Long classId) {
		if (!hasClassAccess(classId, ClassPermission.MANAGE_MEMBER)) {
			throw new AccessDeniedException("Yêu cầu quyền: " + ClassPermission.MANAGE_MEMBER.getLabel());
		}

		return true;
	}

	public boolean manageDirectory(Long classId) {
		if (!hasClassAccess(classId, ClassPermission.MANAGE_DIRECTORY)) {
			throw new AccessDeniedException("Yêu cầu quyền: " + ClassPermission.MANAGE_DIRECTORY.getLabel());
		}

		return true;
	}

	public boolean manageDirectoryItem(
			Long classId,
			Long directoryId
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		DirectoryAccessProjection directory = directoryRepository.findAccessByClazz_IdAndId(classId, directoryId).orElse(null);
		if (directory == null) {
			return false;
		}
		if (directory.getCreatorUserId() != null
				&& directory.getCreatorUserId().equals(userId)) {
			return true;
		}

		return manageDirectory(classId);
	}

	public boolean manageDocument(Long classId) {
		if (!hasClassAccess(classId, ClassPermission.MANAGE_DOCUMENT)) {
			throw new AccessDeniedException("Yêu cầu quyền: " + ClassPermission.MANAGE_DOCUMENT.getLabel());
		}

		return true;
	}

	public boolean manageDocumentById(Long documentId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		DocumentCreatorProjection document = documentRepository.findCreatorById(documentId).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						"Document not exists"
				)
		);

		if (document.getCreatorUserId() != null && document.getCreatorUserId().equals(userId)) {
			return true;
		}

		Long classId = documentRepository.findClassByDocumentId(documentId)
				.map(IdProjection::getId)
				.orElse(null);
		if (classId != null && hasClassAccess(classId, ClassPermission.MANAGE_DOCUMENT)) {
			return true;
		}

		throw new AccessDeniedException("Yêu cầu quyền: " + ClassPermission.MANAGE_DOCUMENT.getLabel());
	}

	public boolean canViewClass(Long classId) {
		ClassIdAndPrivacyProjection clazz = classService.findPrivacyByIdOrThrow(classId);
		if (clazz.getPrivacy() == Class.Privacy.PUBLIC) {
			return true;
		}

		return everyoneInClass(classId);
	}

	public boolean canViewDirectory(Long directoryId) {
		DirectorySlugProjection directory = directoryRepository.findSlugById(directoryId).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						"Directory not exists"
				)
		);

		return canViewClass(directory.getClassId());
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
			throw new AccessDeniedException("Bạn không có quyền truy cập tài liệu này");
		}

		return true;
	}

	public boolean everyoneInClass(Long classId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		if (!classUserService.existsByClassIdAndUserId(classId, userId)) {
			throw new AccessDeniedException("Chỉ thành viên lớp được phép làm việc này");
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

		ClassUserAccessProjection classUser = classUserService.findAccessByClassIdAndUserIdOrThrow(classId, userId);

		if (classUserService.isAdmin(classUser)) {
			return true;
		}
		if (classUserService.isMember(classUser)) {
			return classUserService.hasPermission(classUser, classPermission);
		}

		return false;
	}

}