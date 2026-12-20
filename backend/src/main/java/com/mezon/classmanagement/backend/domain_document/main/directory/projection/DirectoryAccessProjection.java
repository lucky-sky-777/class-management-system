package com.mezon.classmanagement.backend.domain_document.main.directory.projection;

import com.fasterxml.jackson.annotation.JsonProperty;

public interface DirectoryAccessProjection extends DirectorySlugProjection {

	@JsonProperty("creator_user_id")
	Long getCreatorUserId();

}
