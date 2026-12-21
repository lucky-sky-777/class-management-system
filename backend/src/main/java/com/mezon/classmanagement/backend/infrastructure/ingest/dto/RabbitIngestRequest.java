package com.mezon.classmanagement.backend.infrastructure.ingest.dto;

public record RabbitIngestRequest(
		Long classId,
		Long documentId,
		String filePathInS3,
		String originalFileName
) {
}