package com.mezon.classmanagement.backend.domain.deprecated.absencerequest.projection;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.deprecated.absencerequest.entity.AbsenceRequest;

import java.time.Instant;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface AbsenceRequestBaseProjection extends IdProjection, FormattedCreatedAtProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("reason")
	String getReason();

	@JsonProperty("from")
	Instant getFrom();

	@JsonProperty("to")
	Instant getTo();

	@JsonProperty("proof_url")
	String getProofUrl();

	@JsonProperty("status")
	AbsenceRequest.Status getStatus();

	@JsonFormat(pattern = DateTimeConstant.PATTERN_FULL_DATETIME, timezone = DateTimeConstant.TIMEZONE)
	@JsonProperty("acted_at")
	Instant getActedAt();

}
