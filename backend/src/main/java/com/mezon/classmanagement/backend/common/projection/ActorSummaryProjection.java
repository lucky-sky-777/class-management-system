package com.mezon.classmanagement.backend.common.projection;

import com.fasterxml.jackson.annotation.JsonProperty;

public interface ActorSummaryProjection {

	@JsonProperty("actor_user_id")
	Long getActorUserId();

	@JsonProperty("actor_user_display_name")
	String getActorUserDisplayName();

	@JsonProperty("actor_user_avatar_url")
	String getActorUserAvatarUrl();

}
