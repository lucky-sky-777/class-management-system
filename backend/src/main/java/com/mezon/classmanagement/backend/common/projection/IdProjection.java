package com.mezon.classmanagement.backend.common.projection;

import com.fasterxml.jackson.annotation.JsonProperty;

public interface IdProjection {

	@JsonProperty("id")
	Long getId();

}
