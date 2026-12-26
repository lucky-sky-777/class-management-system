package com.mezon.classmanagement.backend.domain.document.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.projection.CreatorSummaryProjection;

@JsonPropertyOrder(value = {
		"id",
		"title",
		"description",
		"file_name",
		"view_count",
		"download_count",
		"bookmark_count",
		"is_bookmarked",
		"creator_user_id",
		"creator_display_name",
		"creator_avatar_url",
		"created_at",
		"status",
		"embedding_status"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface DocumentDetailProjection extends DocumentBaseProjection, CreatorSummaryProjection {

	@JsonProperty("view_count")
	Long getViewCount();

	@JsonProperty("download_count")
	Long getDownloadCount();

	@JsonProperty("bookmark_count")
	Long getBookmarkCount();

	@JsonProperty("is_bookmarked")
	Boolean getIsBookmarked();

}
