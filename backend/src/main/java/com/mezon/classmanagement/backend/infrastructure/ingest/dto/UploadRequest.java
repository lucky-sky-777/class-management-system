package com.mezon.classmanagement.backend.infrastructure.ingest.dto;

import lombok.AccessLevel;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;


@Data
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UploadRequest {
    List<String> tagNames;
}
