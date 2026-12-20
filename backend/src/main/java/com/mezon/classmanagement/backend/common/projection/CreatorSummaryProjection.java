package com.mezon.classmanagement.backend.common.projection;

import com.fasterxml.jackson.annotation.JsonProperty;

public interface CreatorSummaryProjection {

	@JsonProperty("creator_user_id")
	Long getCreatorUserId();

	@JsonProperty("creator_display_name")
	String getCreatorDisplayName();

	@JsonProperty("creator_avatar_url")
	String getCreatorAvatarUrl();

}
