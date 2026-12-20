package com.mezon.classmanagement.backend.domain.deprecated.groupuser.projection;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.entity.GroupUser;

import java.time.Instant;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"group_id",
		"group_name",
		"user_id",
		"user_display_name",
		"user_avatar_url",
		"role",
		"desk",
		"desk_position",
		"attendance_status",
		"joined_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface GroupUserDetailProjection extends IdProjection, GroupUserSeatProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("group_name")
	String getGroupName();

	@JsonProperty("role")
	GroupUser.Role getRole();

	@JsonFormat(pattern = DateTimeConstant.PATTERN_FULL_DATETIME, timezone = DateTimeConstant.TIMEZONE)
	@JsonProperty("joined_at")
	Instant getJoinedAt();

}
