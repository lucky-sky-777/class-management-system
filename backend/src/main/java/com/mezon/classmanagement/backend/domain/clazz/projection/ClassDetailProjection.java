package com.mezon.classmanagement.backend.domain.clazz.projection;

import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder(value = {
		"id",
		"owner_user_id",
		"owner_display_name",
		"owner_avatar_url",
		"name",
		"description",
		"code",
		"avatar_url",
		"privacy",
		"status",
		"created_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ClassDetailProjection extends ClassBaseProjection {

	@JsonProperty("owner_display_name")
	String getOwnerDisplayName();

	@JsonProperty("owner_avatar_url")
	String getOwnerAvatarUrl();

	@JsonProperty("my_role")
	ClassRole getMyRole();

	@JsonProperty("status")
	String getStatus();

}
