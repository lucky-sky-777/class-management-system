package com.mezon.classmanagement.backend.domain.clazz.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ClassBaseProjection extends ClassIdAndPrivacyProjection, FormattedCreatedAtProjection {

	@JsonProperty("owner_user_id")
	Long getOwnerUserId();

	@JsonProperty("name")
	String getName();

	@JsonProperty("description")
	String getDescription();

	@JsonProperty("external_ai_enabled")
	Boolean getExternalAiEnabled();

	@JsonProperty("code")
	String getCode();

	@JsonProperty("avatar_url")
	String getAvatarUrl();

}
