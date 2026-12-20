package com.mezon.classmanagement.backend.domain_document.component.document_tag.tag.dto;

import com.mezon.classmanagement.backend.domain_document.component.document_tag.tag.projection.TagProjection;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Data;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TagResponse implements TagProjection {
    Long id;
    String name;
    String slug;
}