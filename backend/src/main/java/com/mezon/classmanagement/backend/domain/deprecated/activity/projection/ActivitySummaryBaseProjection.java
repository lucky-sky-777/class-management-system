package com.mezon.classmanagement.backend.domain.deprecated.activity.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ActivitySummaryBaseProjection {

	@JsonProperty("user_id")
	Long getUserId();

	@JsonProperty("user_display_name")
	String getUserDisplayName();

	@JsonProperty("user_avatar_url")
	String getUserAvatarUrl();

	@JsonProperty("total_point")
	Short getTotalPoint();

}
