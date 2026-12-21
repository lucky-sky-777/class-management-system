package com.mezon.classmanagement.backend.domain.document.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.infrastructure.document_metadata.projection.DocumentMetadataProjection;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.projection.TagProjection;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record DocumentDetailBundleDto(
		@JsonProperty("document") DocumentDetailProjection document,
		@JsonProperty("metadata") DocumentMetadataProjection metadata,
		@JsonProperty("tags") List<TagProjection> tags
) {
}
