package com.mezon.classmanagement.backend.domain.rag.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import com.mezon.classmanagement.backend.domain.rag.projection.RagChatDetailProjection;
import com.mezon.classmanagement.backend.domain.rag.repository.RagChatRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class RagChatService {

	RagChatRepository ragChatRepository;

	private static Long normalizeClass(Long id) {
		return id != null && id > 0 ? id : null;
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@TokenSecurity.isSelf(#userId) and @ClassSecurity.canUseChat(#scope, #classId, #documentId)")
	public List<RagChatDetailProjection> getRecentHistory(
			Long userId,
			RagChat.Scope scope,
			Long classId,
			Long documentId,
			int limit
	) {
		int safeLimit = Math.max(1, Math.min(limit, 50));
		Pageable pageable = PageRequest.of(0, safeLimit);

		List<RagChatDetailProjection> recentDesc = switch (scope) {
			case DOCUMENT -> {
				if (documentId == null) {
					yield List.of();
				}
				yield ragChatRepository.findDocumentHistory(
						userId, RagChat.Scope.DOCUMENT, documentId, normalizeClass(classId), pageable
				);
			}
			case CLASS -> {
				if (classId == null) {
					yield List.of();
				}
				yield ragChatRepository.findByCreatorIdAndScopeAndClassIdOrderByCreatedAtDescIdDesc(
						userId, RagChat.Scope.CLASS, classId, pageable
				);
			}
			case GLOBAL -> ragChatRepository.findByCreatorIdAndScopeOrderByCreatedAtDescIdDesc(
					userId, RagChat.Scope.GLOBAL, pageable
			);
		};

		List<RagChatDetailProjection> chronological = new ArrayList<>(recentDesc);
		Collections.reverse(chronological);
		return chronological;
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@TokenSecurity.isSelf(#userId) and @ClassSecurity.canUseChat(#scope, #classId, #documentId)")
	public List<RagChatDetailProjection> getHistoryDtos(
			Long userId,
			RagChat.Scope scope,
			Long classId,
			Long documentId,
			int limit
	) {
		return getRecentHistory(userId, scope, classId, documentId, limit);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#userId) and @ClassSecurity.canUseChat(#scope, #classId, #documentId)")
	public RagChat saveTurn(
			Long userId,
			RagChat.Scope scope,
			Long classId,
			Long documentId,
			String question,
			String answer
	) {
		Long normalizedClassId = normalizeClass(classId);
		Long normalizedDocId = (documentId != null && documentId > 0) ? documentId : null;

		RagChat ragChat = RagChat.builder()
				.creator(User.create(userId))
				.scope(scope)
				.classId(normalizedClassId)
				.documentId(normalizedDocId)
				.question(question)
				.answer(answer)
				.build();

		return ragChatRepository.save(ragChat);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#userId)")
	public void clearHistory(
			Long userId,
			RagChat.Scope scope,
			Long classId,
			Long documentId
	) {
		switch (scope) {
			case DOCUMENT -> {
				if (documentId != null) {
					ragChatRepository.deleteDocumentHistory(
							userId, RagChat.Scope.DOCUMENT, documentId, normalizeClass(classId)
					);
				}
			}
			case CLASS -> {
				if (classId != null) {
					ragChatRepository.deleteByCreatorIdAndScopeAndClassId(
							userId, RagChat.Scope.CLASS, classId
					);
				}
			}
			case GLOBAL -> ragChatRepository.deleteByCreatorIdAndScope(
					userId, RagChat.Scope.GLOBAL
			);
		}
	}

}
