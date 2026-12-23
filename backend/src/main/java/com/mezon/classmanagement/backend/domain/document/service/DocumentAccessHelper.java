package com.mezon.classmanagement.backend.domain.document.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.document.entity.Document;

import java.util.List;

/**
 * Stateless helper encapsulating document permission checks and denial message formatting.
 */
final class DocumentAccessHelper {

	private DocumentAccessHelper() {
	}

	static boolean hasManageDocumentPermission(
			ClassUserRepository classUserRepository,
			Long clientUserId,
			Long classId
	) {
		if (classId == null || clientUserId == null) {
			throw denied();
		}
		var access = classUserRepository.findAccessByClazz_IdAndUser_Id(classId, clientUserId)
				.filter(ClassAccessPolicy::active).orElseThrow(DocumentAccessHelper::denied);
		return ClassAccessPolicy.grants(access, ClassPermission.MANAGE_DOCUMENT);
	}

	static void ensureCanManageDocument(
			ClassUserRepository classUserRepository,
			Long clientUserId,
			Document document,
			Long classId
	) {
		var access = classId == null || clientUserId == null ? null
				: classUserRepository.findAccessByClazz_IdAndUser_Id(classId, clientUserId).orElse(null);
		Long creator = document.getCreator() == null ? null : document.getCreator().getId();
		if (!ClassAccessPolicy.canManageItem(access, clientUserId, creator, ClassPermission.MANAGE_DOCUMENT)) {
			throw denied();
		}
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
