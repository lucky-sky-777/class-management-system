package com.mezon.classmanagement.backend.domain_document.main.directory.projection;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.IdProjection;

public interface DirectorySlugProjection extends IdProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("slug")
	String getSlug();

}
