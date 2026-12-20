package com.mezon.classmanagement.backend.domain.deprecated.groupuser.projection;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.entity.GroupUser;

public interface GroupUserSeatProjection {

	@JsonProperty("group_id")
	Long getGroupId();

	@JsonProperty("desk")
	Short getDesk();

	@JsonProperty("desk_position")
	Short getDeskPosition();

	@JsonProperty("user_id")
	Long getUserId();

	@JsonProperty("user_display_name")
	String getUserDisplayName();

	@JsonProperty("user_avatar_url")
	String getUserAvatarUrl();

	@JsonProperty("attendance_status")
	GroupUser.AttendanceStatus getAttendanceStatus();

}
