package com.mezon.classmanagement.backend.common.security.authority;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;

@SuppressWarnings(value = {WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Getter
@RequiredArgsConstructor
public enum ClassPermission implements ClassRoleOrPermission {

	MANAGE_MEMBER("Quản lý thành viên"),
	MANAGE_DIRECTORY("Quản lý thư mục"),
	MANAGE_DOCUMENT("Quản lý tài liệu");

	String label;

}