package com.mezon.classmanagement.backend.domain.deprecated.activity.activityregistration.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.projection.CreatorSummaryProjection;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"activity_id",
		"proof_url",
		"created_at",
		"creator_user_id",
		"creator_display_name",
		"creator_avatar_url",
		"status",
		"actor_user_id",
		"actor_display_name",
		"actor_avatar_url"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ActivityRegistrationDetailProjection extends ActivityRegistrationBaseProjection, CreatorSummaryProjection {

	@JsonProperty("actor_user_id")
	Long getActorUserId();

	@JsonProperty("actor_display_name")
	String getActorDisplayName();

	@JsonProperty("actor_avatar_url")
	String getActorAvatarUrl();

}
