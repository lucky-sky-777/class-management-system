package com.mezon.classmanagement.backend.domain.deprecated.activity.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder(value = {
		"rank",
		"user_id",
		"user_display_name",
		"user_avatar_url",
		"total_point"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ActivitySummaryProjection extends ActivitySummaryBaseProjection {

	@JsonProperty("rank")
	Short getRank();

}
