package com.mezon.classmanagement.backend.domain_document.main.rag.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain_document.main.rag.entity.RagChat;

import java.time.Instant;

public interface RagChatDetailProjection extends IdProjection, RagChatTurnProjection {

	RagChat.Scope getScope();

	Long getClassId();

	Long getDocumentId();

	Instant getCreatedAt();

}
