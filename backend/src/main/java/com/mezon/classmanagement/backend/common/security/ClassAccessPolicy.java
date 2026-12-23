package com.mezon.classmanagement.backend.common.security;

import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;

public final class ClassAccessPolicy {
	private ClassAccessPolicy() {}

	public static boolean active(ClassUserAccessProjection access) {
		return access != null && (access.getRole() == ClassRole.CLASS_ADMIN || access.getRole() == ClassRole.CLASS_MEMBER);
	}

	public static boolean isAdmin(ClassUserAccessProjection access) {
		return active(access) && access.getRole() == ClassRole.CLASS_ADMIN;
	}

	public static boolean hasAnyDelegatedPermission(ClassUserAccessProjection access) {
		return active(access) && access.getPermissions() != null && !access.getPermissions().isEmpty();
	}

	public static boolean grants(ClassUserAccessProjection access, ClassPermission permission) {
		return active(access) && permission != null && (access.getRole() == ClassRole.CLASS_ADMIN
				|| (access.getPermissions() != null && access.getPermissions().contains(permission)));
	}

	public static boolean canManageItem(
			ClassUserAccessProjection access,
			Long actor,
			Long creator,
			ClassUserAccessProjection creatorAccess,
			Long ownerId,
			ClassPermission permission
	) {
		boolean creatorElevated = (ownerId != null && creator != null && ownerId.equals(creator))
				|| isAdmin(creatorAccess);
		return canManageItem(access, actor, creator, creatorElevated, permission);
	}

	public static boolean canManageItem(
			ClassUserAccessProjection access,
			Long actor,
			Long creator,
			boolean creatorElevated,
			ClassPermission permission
	) {
		if (actor == null || creator == null || !active(access)
				|| (permission != ClassPermission.MANAGE_DOCUMENT && permission != ClassPermission.MANAGE_DIRECTORY)) {
			return false;
		}
		if (actor.equals(creator)) {
			return true;
		}
		if (!grants(access, permission)) {
			return false;
		}
		return isAdmin(access) || !creatorElevated;
	}
}
