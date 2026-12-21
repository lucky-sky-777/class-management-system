package com.mezon.classmanagement.backend.domain.auth.projection;

import com.fasterxml.jackson.annotation.JsonProperty;

public interface UserAuthProjection extends UserBasicProjection {

	@JsonProperty("email")
	String getEmail();

}
