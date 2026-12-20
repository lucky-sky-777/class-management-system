package com.mezon.classmanagement.backend.domain.classuser.projection;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;
import com.mezon.classmanagement.backend.common.projection.IdProjection;

import java.time.Instant;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"class_name",
		"user_id",
		"user_display_name",
		"user_avatar_url",
		"role",
		"permissions",
		"is_owner",
		"joined_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ClassUserDetailProjection extends IdProjection, ClassUserAccessProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("class_name")
	String getClassName();

	@JsonProperty("user_id")
	Long getUserId();

	@JsonProperty("user_display_name")
	String getUserDisplayName();

	@JsonProperty("user_avatar_url")
	String getUserAvatarUrl();

	@JsonProperty("is_owner")
	Boolean getIsOwner();

	@JsonFormat(pattern = DateTimeConstant.PATTERN_FULL_DATETIME, timezone = DateTimeConstant.TIMEZONE)
	@JsonProperty("joined_at")
	Instant getJoinedAt();

}
