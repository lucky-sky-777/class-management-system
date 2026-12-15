package com.mezon.classmanagement.backend.domain_document.main.rag.dto.reponse;

import com.mezon.classmanagement.backend.domain_document.main.rag.entity.RagChat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RagChatResponseDto {

	private Long id;
	private String question;
	private String answer;
	private RagChat.Scope scope;
	private Long classId;
	private Long documentId;
	private Instant createdAt;

}
