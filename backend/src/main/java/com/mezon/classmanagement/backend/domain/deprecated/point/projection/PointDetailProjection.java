package com.mezon.classmanagement.backend.domain.deprecated.point.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;
import com.mezon.classmanagement.backend.common.projection.IdProjection;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"group_id",
		"description",
		"point",
		"actor_user_id",
		"actor_display_name",
		"actor_avatar_url",
		"created_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface PointDetailProjection extends IdProjection, FormattedCreatedAtProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("group_id")
	Long getGroupId();

	@JsonProperty("description")
	String getDescription();

	@JsonProperty("point")
	Short getPoint();

	@JsonProperty("actor_user_id")
	Long getActorUserId();

	@JsonProperty("actor_display_name")
	String getActorDisplayName();

	@JsonProperty("actor_avatar_url")
	String getActorAvatarUrl();

}
