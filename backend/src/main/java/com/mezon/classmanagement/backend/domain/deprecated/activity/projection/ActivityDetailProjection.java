package com.mezon.classmanagement.backend.domain.deprecated.activity.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;
import com.mezon.classmanagement.backend.common.projection.IdProjection;

import java.time.Instant;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"name",
		"description",
		"start_at",
		"end_at",
		"registration_end_at",
		"location",
		"point",
		"is_mandatory",
		"created_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ActivityDetailProjection extends IdProjection, FormattedCreatedAtProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("name")
	String getName();

	@JsonProperty("description")
	String getDescription();

	@JsonProperty("start_at")
	Instant getStartAt();

	@JsonProperty("end_at")
	Instant getEndAt();

	@JsonProperty("registration_end_at")
	Instant getRegistrationEndAt();

	@JsonProperty("location")
	String getLocation();

	@JsonProperty("point")
	Short getPoint();

	@JsonProperty("is_mandatory")
	Boolean getIsMandatory();

}
