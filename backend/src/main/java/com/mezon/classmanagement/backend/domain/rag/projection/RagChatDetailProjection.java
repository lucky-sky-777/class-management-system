package com.mezon.classmanagement.backend.domain.rag.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;

import java.time.Instant;

public interface RagChatDetailProjection extends IdProjection, RagChatTurnProjection {

	RagChat.Scope getScope();

	Long getClassId();

	Long getDocumentId();

	Instant getCreatedAt();

}
