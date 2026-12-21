package com.mezon.classmanagement.backend.domain.deprecated.point.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder(value = {
		"rank",
		"week_1_point",
		"week_2_point",
		"week_3_point",
		"week_4_point",
		"group_name",
		"total_point"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface MonthPointRankingProjection extends MonthPointRankingBaseProjection {

	@JsonProperty("rank")
	Short getRank();

}
