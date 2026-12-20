package com.mezon.classmanagement.backend.domain_document.component.document_chunk.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;

public interface DocumentChunkBaseProjection extends IdProjection {

	Long getDocumentId();

	Short getIndex();

	String getContent();

}
