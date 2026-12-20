package com.mezon.classmanagement.backend.domain.deprecated.group.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"name",
		"created_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface GroupDetailProjection extends GroupBaseProjection, FormattedCreatedAtProjection {

	@JsonProperty("class_id")
	Long getClassId();

}
