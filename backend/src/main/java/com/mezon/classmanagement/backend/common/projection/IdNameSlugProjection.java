package com.mezon.classmanagement.backend.common.projection;

import com.fasterxml.jackson.annotation.JsonProperty;

public interface IdNameSlugProjection extends IdProjection {

	@JsonProperty("name")
	String getName();

	@JsonProperty("slug")
	String getSlug();

}
