package com.mezon.classmanagement.backend.domain_document.component.document_metadata.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

import java.util.Map;

@JsonPropertyOrder(value = {
		"document_id",
		"metadata"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface DocumentMetadataProjection {

	@JsonProperty("document_id")
	Long getDocumentId();

	@JsonProperty("metadata")
	Map<String, Object> getMetadata();

}
