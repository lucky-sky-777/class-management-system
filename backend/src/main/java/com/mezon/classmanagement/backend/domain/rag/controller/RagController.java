package com.mezon.classmanagement.backend.domain.rag.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.rag.dto.request.RagAskRequestDto;
import com.mezon.classmanagement.backend.domain.rag.dto.response.RagAnswerResponseDto;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import com.mezon.classmanagement.backend.domain.rag.projection.RagChatDetailProjection;
import com.mezon.classmanagement.backend.domain.rag.service.RagChatService;
import com.mezon.classmanagement.backend.domain.rag.service.RagService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@SuppressWarnings(value = {WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/rag")
@RestController
public class RagController {

	AuthService authService;
	JwtService jwtService;
	RagService ragService;
	RagChatService ragChatService;

	private Long getCurrentUserId() {
		Authentication authentication = authService.getAuthentication();
		return jwtService.extractUserIdFromAuthentication(authentication);
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@PostMapping("/global")
	public ResponseDTO<RagAnswerResponseDto> askGlobal(
			@Valid @RequestBody RagAskRequestDto request
	) throws Exception {
		Long userId = getCurrentUserId();
		RagAnswerResponseDto response = ragService.askGlobal(userId, request.getQuestion(), request.isUseHyde());
		return ResponseDTO.ok("Answer generated successfully", response);
	}

	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
	@PostMapping("/classes/{classId}")
	public ResponseDTO<RagAnswerResponseDto> askInClass(
			@PathVariable Long classId,
			@Valid @RequestBody RagAskRequestDto request
	) throws Exception {
		Long userId = getCurrentUserId();
		RagAnswerResponseDto response = ragService.askInClass(userId, classId, request.getQuestion(), request.isUseHyde());
		return ResponseDTO.ok("Answer generated successfully", response);
	}

	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@PostMapping("/classes/{classId}/documents/{documentId}")
	public ResponseDTO<RagAnswerResponseDto> askInDocument(
			@PathVariable Long classId,
			@PathVariable Long documentId,
			@Valid @RequestBody RagAskRequestDto request
	) throws Exception {
		Long userId = getCurrentUserId();
		RagAnswerResponseDto response = ragService.askInDocument(userId, classId, documentId, request.getQuestion(), request.isUseHyde());
		return ResponseDTO.ok("Answer generated successfully", response);
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@GetMapping("/global/history")
	public ResponseDTO<List<RagChatDetailProjection>> getGlobalHistory(
			@RequestParam(defaultValue = "30") int limit
	) {
		Long userId = getCurrentUserId();
		return ResponseDTO.ok(
				"Get RAG chat history successful",
				ragChatService.getHistoryDtos(userId, RagChat.Scope.GLOBAL, null, null, Math.max(1, Math.min(limit, 100)))
		);
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@DeleteMapping("/global/history")
	public ResponseDTO<Void> clearGlobalHistory() {
		Long userId = getCurrentUserId();
		ragChatService.clearHistory(userId, RagChat.Scope.GLOBAL, null, null);
		return ResponseDTO.ok("Clear RAG chat history successful");
	}

	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
	@GetMapping("/classes/{classId}/history")
	public ResponseDTO<List<RagChatDetailProjection>> getClassHistory(
			@PathVariable Long classId,
			@RequestParam(defaultValue = "30") int limit
	) {
		Long userId = getCurrentUserId();
		return ResponseDTO.ok(
				"Get RAG chat history successful",
				ragChatService.getHistoryDtos(userId, RagChat.Scope.CLASS, classId, null, Math.max(1, Math.min(limit, 100)))
		);
	}

	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
	@DeleteMapping("/classes/{classId}/history")
	public ResponseDTO<Void> clearClassHistory(
			@PathVariable Long classId
	) {
		Long userId = getCurrentUserId();
		ragChatService.clearHistory(userId, RagChat.Scope.CLASS, classId, null);
		return ResponseDTO.ok("Clear RAG chat history successful");
	}

	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping("/classes/{classId}/documents/{documentId}/history")
	public ResponseDTO<List<RagChatDetailProjection>> getDocumentHistory(
			@PathVariable Long classId,
			@PathVariable Long documentId,
			@RequestParam(defaultValue = "30") int limit
	) {
		Long userId = getCurrentUserId();
		return ResponseDTO.ok(
				"Get RAG chat history successful",
				ragChatService.getHistoryDtos(userId, RagChat.Scope.DOCUMENT, classId, documentId, Math.max(1, Math.min(limit, 100)))
		);
	}

	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@DeleteMapping("/classes/{classId}/documents/{documentId}/history")
	public ResponseDTO<Void> clearDocumentHistory(
			@PathVariable Long classId,
			@PathVariable Long documentId
	) {
		Long userId = getCurrentUserId();
		ragChatService.clearHistory(userId, RagChat.Scope.DOCUMENT, classId, documentId);
		return ResponseDTO.ok("Clear RAG chat history successful");
	}

}
