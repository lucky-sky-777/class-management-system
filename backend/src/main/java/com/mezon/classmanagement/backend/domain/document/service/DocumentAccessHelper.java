package com.mezon.classmanagement.backend.domain.document.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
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
		return classId != null && classUserRepository.findAccessByClazz_IdAndUser_Id(classId, clientUserId)
				.map(cu -> ClassRole.CLASS_ADMIN == cu.getRole()
						|| (cu.getPermissions() != null && cu.getPermissions().contains(ClassPermission.MANAGE_DOCUMENT)))
				.orElse(false);
	}

	static void ensureCanManageDocument(
			ClassUserRepository classUserRepository,
			Long clientUserId,
			Document document,
			Long classId
	) {
		boolean isCreator = document.getCreator() != null
				&& document.getCreator().getId().equals(clientUserId);
		if (isCreator) {
			return;
		}

		if (!hasManageDocumentPermission(classUserRepository, clientUserId, classId)) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					DocumentExceptionMessage.ACCESS_DENIED
			);
		}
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
