package com.mezon.classmanagement.backend.common.projection;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;

import java.time.Instant;

public interface FormattedCreatedAtProjection {

	@JsonFormat(
			pattern = DateTimeConstant.PATTERN_FULL_DATETIME,
			timezone = DateTimeConstant.TIMEZONE
	)
	@JsonProperty("created_at")
	Instant getCreatedAt();

}
