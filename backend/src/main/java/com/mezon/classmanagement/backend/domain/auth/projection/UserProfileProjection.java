package com.mezon.classmanagement.backend.domain.auth.projection;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;
import com.mezon.classmanagement.backend.domain.auth.entity.User;

import java.time.Instant;

@JsonPropertyOrder(value = {
		"id",
		"provider",
		"username",
		"display_name",
		"avatar_url",
		"phone",
		"email",
		"joined_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface UserProfileProjection extends UserAuthProjection {

	@JsonProperty("provider")
	User.Provider getProvider();

	@JsonProperty("phone")
	String getPhone();

	@JsonProperty("school")
	String getSchool();

	@JsonProperty("major")
	String getMajor();

	@JsonFormat(pattern = DateTimeConstant.PATTERN_FULL_DATETIME, timezone = DateTimeConstant.TIMEZONE)
	@JsonProperty("joined_at")
	Instant getJoinedAt();

}
