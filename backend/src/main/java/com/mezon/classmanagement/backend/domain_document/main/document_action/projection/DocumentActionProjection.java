package com.mezon.classmanagement.backend.domain_document.main.document_action.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

import java.time.Instant;

@JsonPropertyOrder(value = {
		"document_id",
		"creator_user_id",
		"created_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface DocumentActionProjection {

	@JsonProperty("document_id")
	Long getDocumentId();

	@JsonProperty("creator_user_id")
	Long getCreatorUserId();

	@JsonProperty("created_at")
	Instant getCreatedAt();

}
