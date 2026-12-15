package com.mezon.classmanagement.backend.domain_document.main.document.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentPreviewUrlResponseDto {

	@JsonProperty(value = "url")
	private String url;

	@JsonProperty(value = "expires_in_seconds")
	private Long expiresInSeconds;

	@JsonProperty(value = "file_name")
	private String fileName;

	@JsonProperty(value = "file_extension")
	private String fileExtension;

}
