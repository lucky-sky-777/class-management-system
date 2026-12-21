package com.mezon.classmanagement.backend.domain.auth.projection;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.IdProjection;

public interface UserBasicProjection extends IdProjection {

	@JsonProperty("username")
	String getUsername();

	@JsonProperty("display_name")
	String getDisplayName();

	@JsonProperty("avatar_url")
	String getAvatarUrl();

}
