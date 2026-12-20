package com.mezon.classmanagement.backend.domain_document.component.document_metadata.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.domain_document.component.document_metadata.projection.DocumentMetadataProjection;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.util.Map;

@JsonPropertyOrder(value = {
        "document_id",
        "metadata"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class DocumentMetadataResponseDto implements DocumentMetadataProjection {

    @JsonProperty(value = "document_id")
    Long documentId;

    @JsonProperty(value = "metadata")
    Map<String, Object> metadata;

}