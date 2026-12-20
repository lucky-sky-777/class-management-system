package com.mezon.classmanagement.backend.domain.classuser.projection;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;

import java.util.List;

public interface ClassUserAccessProjection {

	@JsonProperty("role")
	ClassRole getRole();

	@JsonProperty("permissions")
	List<ClassPermission> getPermissions();

}
