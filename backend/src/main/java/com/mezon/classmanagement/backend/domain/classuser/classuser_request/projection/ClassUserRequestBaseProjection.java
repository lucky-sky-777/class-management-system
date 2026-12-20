package com.mezon.classmanagement.backend.domain.classuser.classuser_request.projection;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.entity.ClassUserRequest;

import java.time.Instant;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ClassUserRequestBaseProjection extends IdProjection, FormattedCreatedAtProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("message")
	String getMessage();

	@JsonProperty("status")
	ClassUserRequest.Status getStatus();

	@JsonFormat(pattern = DateTimeConstant.PATTERN_FULL_DATETIME, timezone = DateTimeConstant.TIMEZONE)
	@JsonProperty("acted_at")
	Instant getActedAt();

}
