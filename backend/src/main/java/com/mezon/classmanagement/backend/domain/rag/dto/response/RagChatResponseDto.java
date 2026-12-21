package com.mezon.classmanagement.backend.domain.rag.dto.response;

import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import com.mezon.classmanagement.backend.domain.rag.projection.RagChatDetailProjection;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RagChatResponseDto implements RagChatDetailProjection {

	private Long id;
	private String question;
	private String answer;
	private RagChat.Scope scope;
	private Long classId;
	private Long documentId;
	private Instant createdAt;

}
