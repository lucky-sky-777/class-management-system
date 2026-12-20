package com.mezon.classmanagement.backend.domain_document.component.document_tag.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;

import java.time.Instant;

public interface DocumentTagProjection extends IdProjection, DocumentTagIdsProjection {

	Long getDocumentId();

	String[] getInternalTags();

	Instant getUpdatedAt();

}
