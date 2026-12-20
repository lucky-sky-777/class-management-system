package com.mezon.classmanagement.backend.domain.deprecated.activity.activityregistration.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.deprecated.activity.activityregistration.entity.ActivityRegistration;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface ActivityRegistrationBaseProjection extends IdProjection, FormattedCreatedAtProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("activity_id")
	Long getActivityId();

	@JsonProperty("proof_url")
	String getProofUrl();

	@JsonProperty("status")
	ActivityRegistration.Status getStatus();

}
