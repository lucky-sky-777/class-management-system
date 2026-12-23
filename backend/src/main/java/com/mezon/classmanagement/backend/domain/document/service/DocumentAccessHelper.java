package com.mezon.classmanagement.backend.domain.document.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentCreatorProjection;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Stateless helper encapsulating document permission checks and denial message formatting.
 */
final class DocumentAccessHelper {

	private DocumentAccessHelper() {
	}

	static void ensureCanManageDocument(
			ClassUserRepository classUserRepository,
			ClassRepository classRepository,
			Long clientUserId,
			Document document,
			Long classId
	) {
		var access = classId == null || clientUserId == null ? null
				: classUserRepository.findAccessByClazz_IdAndUser_Id(classId, clientUserId).orElse(null);
		Long creator = document.getCreator() == null ? null : document.getCreator().getId();
		boolean allowed;
		if (ClassAccessPolicy.isAdmin(access) || (clientUserId != null && clientUserId.equals(creator))) {
			allowed = ClassAccessPolicy.canManageItem(access, clientUserId, creator, false, ClassPermission.MANAGE_DOCUMENT);
		} else {
			var creatorAccess = classId == null || creator == null ? null
					: classUserRepository.findAccessByClazz_IdAndUser_Id(classId, creator).orElse(null);
			Long ownerId = classId == null ? null : classRepository.findOwnerIdById(classId).orElse(null);
			allowed = ClassAccessPolicy.canManageItem(access, clientUserId, creator, creatorAccess, ownerId, ClassPermission.MANAGE_DOCUMENT);
		}
		if (!allowed) {
			throw denied();
		}
	}

	static Set<Long> findDelegatedManageableDocumentIds(
			ClassUserRepository classUserRepository,
			ClassRepository classRepository,
			DocumentRepository documentRepository,
			com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection access,
			Long clientUserId,
			Long classId,
			Long directoryId,
			List<Long> documentIds
	) {
		Long ownerId = classRepository.findOwnerIdById(classId).orElse(null);
		Set<Long> adminIds = new HashSet<>(classUserRepository.findAdminUserIdsByClazz_Id(classId));
		List<DocumentCreatorProjection> creators = documentRepository.findCreatorsByClassAndDirectoryAndIdIn(
				classId, directoryId, documentIds);
		Set<Long> allowedIds = new HashSet<>();
		for (DocumentCreatorProjection item : creators) {
			Long creatorId = item.getCreatorUserId();
			boolean creatorElevated = (ownerId != null && ownerId.equals(creatorId))
					|| (creatorId != null && adminIds.contains(creatorId));
			if (ClassAccessPolicy.canManageItem(access, clientUserId, creatorId, creatorElevated, ClassPermission.MANAGE_DOCUMENT)) {
				allowedIds.add(item.getId());
			}
		}
		return allowedIds;
	}

	private static GlobalException denied() {
		return new GlobalException(GlobalException.Type.PERMISSION_DENIED, DocumentExceptionMessage.ACCESS_DENIED);
	}

	static String formatIdList(List<Long> ids) {
		StringBuilder stringBuilder = new StringBuilder();
		stringBuilder.append("[");
		for (int index = 0; index < ids.size(); index++) {
			if (index > 0) {
				stringBuilder.append(", ");
			}
			stringBuilder.append(ids.get(index));
		}
		stringBuilder.append("]");
		return stringBuilder.toString();
	}

}
