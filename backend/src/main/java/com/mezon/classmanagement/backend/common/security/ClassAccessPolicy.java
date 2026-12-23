package com.mezon.classmanagement.backend.common.security;

import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;

public final class ClassAccessPolicy {
	private ClassAccessPolicy() {}

	public static boolean active(ClassUserAccessProjection access) {
		return access != null && (access.getRole() == ClassRole.CLASS_ADMIN || access.getRole() == ClassRole.CLASS_MEMBER);
	}

	public static boolean grants(ClassUserAccessProjection access, ClassPermission permission) {
		return active(access) && permission != null && (access.getRole() == ClassRole.CLASS_ADMIN
				|| (access.getPermissions() != null && access.getPermissions().contains(permission)));
	}

	public static boolean canManageItem(ClassUserAccessProjection access, Long actor, Long creator, ClassPermission permission) {
		return actor != null && active(access)
				&& (permission == ClassPermission.MANAGE_DOCUMENT || permission == ClassPermission.MANAGE_DIRECTORY)
				&& (actor.equals(creator) || grants(access, permission));
	}
}
