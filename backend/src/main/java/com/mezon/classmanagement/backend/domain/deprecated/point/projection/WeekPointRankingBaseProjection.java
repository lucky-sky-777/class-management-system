package com.mezon.classmanagement.backend.domain.deprecated.point.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface WeekPointRankingBaseProjection {

	@JsonProperty("group_name")
	String getGroupName();

	@JsonProperty("total_point")
	Short getTotalPoint();

}
