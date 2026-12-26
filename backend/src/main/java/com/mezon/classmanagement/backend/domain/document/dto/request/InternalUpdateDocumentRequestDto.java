package com.mezon.classmanagement.backend.domain.document.dto.request;

import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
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
public class InternalUpdateDocumentRequestDto {

	Document.Status status;
	Vector1536 embedding;
	Document.EmbeddingStatus embeddingStatus;

	public InternalUpdateDocumentRequestDto(Document.Status status, Vector1536 embedding) {
		this.status = status;
		this.embedding = embedding;
		this.embeddingStatus = null;
	}

}