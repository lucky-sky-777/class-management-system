package com.mezon.classmanagement.backend.infrastructure.document_tag.tag.dto;


import lombok.AccessLevel;
import lombok.Data;
import lombok.experimental.FieldDefaults;

@Data
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TagCreateRequest {
    String name;
}
