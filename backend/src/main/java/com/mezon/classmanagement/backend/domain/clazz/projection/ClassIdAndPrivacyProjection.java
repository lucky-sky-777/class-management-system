package com.mezon.classmanagement.backend.domain.clazz.projection;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;

public interface ClassIdAndPrivacyProjection extends IdProjection {

	@JsonProperty("privacy")
	Class.Privacy getPrivacy();

}
