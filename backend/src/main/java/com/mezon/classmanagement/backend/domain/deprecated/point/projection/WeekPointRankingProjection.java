package com.mezon.classmanagement.backend.domain.deprecated.point.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder(value = {
		"rank",
		"group_name",
		"total_point"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface WeekPointRankingProjection extends WeekPointRankingBaseProjection {

	@JsonProperty("rank")
	Short getRank();

}
