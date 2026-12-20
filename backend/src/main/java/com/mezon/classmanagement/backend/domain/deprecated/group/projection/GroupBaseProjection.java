package com.mezon.classmanagement.backend.domain.deprecated.group.projection;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.IdProjection;

public interface GroupBaseProjection extends IdProjection {

	@JsonProperty("name")
	String getName();

}
