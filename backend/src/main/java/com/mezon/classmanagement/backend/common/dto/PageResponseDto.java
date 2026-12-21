package com.mezon.classmanagement.backend.common.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;

import java.util.List;

@JsonPropertyOrder({
		"content",
		"page",
		"size",
		"total_elements",
		"total_pages",
		"has_next",
		"has_previous"
})
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class PageResponseDto<T> {

	@JsonProperty("content")
	List<T> content;

	@JsonProperty("page")
	int page;

	@JsonProperty("size")
	int size;

	@JsonProperty("total_elements")
	long totalElements;

	@JsonProperty("total_pages")
	int totalPages;

	@JsonProperty("has_next")
	boolean hasNext;

	@JsonProperty("has_previous")
	boolean hasPrevious;

	public static <T> PageResponseDto<T> from(Page<T> springPage) {
		return PageResponseDto.<T>builder()
				.content(springPage.getContent())
				.page(springPage.getNumber())
				.size(springPage.getSize())
				.totalElements(springPage.getTotalElements())
				.totalPages(springPage.getTotalPages())
				.hasNext(springPage.hasNext())
				.hasPrevious(springPage.hasPrevious())
				.build();
	}

}
