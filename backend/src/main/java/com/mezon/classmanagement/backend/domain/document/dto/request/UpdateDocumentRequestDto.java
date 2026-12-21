package com.mezon.classmanagement.backend.domain.document.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class UpdateDocumentRequestDto {

	@Size(max = 255, message = "Tiêu đề không được vượt quá 255 ký tự")
	@JsonProperty(value = "title")
	String title;

	@Size(max = 2000, message = "Mô tả không được vượt quá 2000 ký tự")
	@JsonProperty(value = "description")
	String description;

}
