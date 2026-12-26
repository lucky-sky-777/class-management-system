package com.mezon.classmanagement.backend.domain.documentaction.document_view.projection;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;
import com.mezon.classmanagement.backend.domain.document.entity.Document;

import java.time.Instant;

@JsonPropertyOrder(value = {
		"id",
		"title",
		"file_name",
		"file_extension",
		"creator_user_id",
		"creator_display_name",
		"creator_avatar_url",
		"class_id",
		"class_name",
		"created_at",
		"viewed_at",
		"status",
		"embedding_status"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface RecentViewedDocumentProjection {

	@JsonProperty("id")
	Long getId();

	@JsonProperty("title")
	String getTitle();

	@JsonProperty("file_name")
	String getFileName();

	@JsonProperty("file_extension")
	String getFileExtension();

	@JsonProperty("creator_user_id")
	Long getCreatorUserId();

	@JsonProperty("creator_display_name")
	String getCreatorDisplayName();

	@JsonProperty("creator_avatar_url")
	String getCreatorAvatarUrl();

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("class_name")
	String getClassName();

	@JsonFormat(
			pattern = DateTimeConstant.PATTERN_FULL_DATETIME,
			timezone = DateTimeConstant.TIMEZONE
	)
	@JsonProperty("created_at")
	Instant getCreatedAt();

	@JsonProperty("viewed_at")
	Instant getViewedAt();

	@JsonProperty("status")
	Document.Status getStatus();

	@JsonProperty("embedding_status")
	Document.EmbeddingStatus getEmbeddingStatus();

}
