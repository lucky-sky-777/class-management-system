package com.mezon.classmanagement.backend.domain.deprecated.fund.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.deprecated.fund.entity.Fund;

import java.time.Instant;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface FundBaseProjection extends IdProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("type")
	Fund.Type getType();

	@JsonProperty("amount")
	Long getAmount();

	@JsonProperty("title")
	String getTitle();

	@JsonProperty("description")
	String getDescription();

	@JsonProperty("created_at")
	Instant getCreatedAt();

	@JsonProperty("creator_user_id")
	Long getCreatorUserId();

}
