package com.mezon.classmanagement.backend.domain.document.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.document.entity.Document;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface DocumentBaseProjection extends IdProjection, FormattedCreatedAtProjection {

	@JsonProperty("title")
	String getTitle();

	@JsonProperty("description")
	String getDescription();

	@JsonProperty("file_name")
	String getFileName();

	@JsonProperty("status")
	Document.Status getStatus();

	@JsonProperty("embedding_status")
	Document.EmbeddingStatus getEmbeddingStatus();

}
