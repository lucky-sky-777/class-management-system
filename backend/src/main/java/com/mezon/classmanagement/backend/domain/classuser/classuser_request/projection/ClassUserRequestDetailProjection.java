package com.mezon.classmanagement.backend.domain.classuser.classuser_request.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.projection.ActorSummaryProjection;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"message",
		"user_id",
		"user_display_name",
		"user_avatar_url",
		"created_at",
		"status",
		"actor_user_id",
		"actor_user_display_name",
		"actor_user_avatar_url",
		"acted_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ClassUserRequestDetailProjection extends ClassUserRequestBaseProjection, ActorSummaryProjection {

	@JsonProperty("user_id")
	Long getCreatorUserId();

	@JsonProperty("user_display_name")
	String getCreatorUserDisplayName();

	@JsonProperty("user_avatar_url")
	String getCreatorUserAvatarUrl();

}
