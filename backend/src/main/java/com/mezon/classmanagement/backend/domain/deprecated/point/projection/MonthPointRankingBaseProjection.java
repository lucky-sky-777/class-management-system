package com.mezon.classmanagement.backend.domain.deprecated.point.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface MonthPointRankingBaseProjection extends WeekPointRankingBaseProjection {

	@JsonProperty("week_1_point")
	Short getWeek1Point();

	@JsonProperty("week_2_point")
	Short getWeek2Point();

	@JsonProperty("week_3_point")
	Short getWeek3Point();

	@JsonProperty("week_4_point")
	Short getWeek4Point();

}
