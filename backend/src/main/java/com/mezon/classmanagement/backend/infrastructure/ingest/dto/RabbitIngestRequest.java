package com.mezon.classmanagement.backend.infrastructure.ingest.dto;

import java.util.UUID;

public record RabbitIngestRequest(
		Long classId,
		Long documentId,
		String filePathInS3,
		String originalFileName,
		UUID generation
) {
}
