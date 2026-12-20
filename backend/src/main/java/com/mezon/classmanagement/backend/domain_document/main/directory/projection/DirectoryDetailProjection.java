package com.mezon.classmanagement.backend.domain_document.main.directory.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;
import com.mezon.classmanagement.backend.common.projection.IdNameSlugProjection;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"name",
		"slug",
		"creator_user_id",
		"created_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface DirectoryDetailProjection extends DirectoryAccessProjection, IdNameSlugProjection, FormattedCreatedAtProjection {
}
