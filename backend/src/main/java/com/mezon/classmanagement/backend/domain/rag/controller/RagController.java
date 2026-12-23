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
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import org.springframework.security.access.AccessDeniedException;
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

@Slf4j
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

	/**
	 * 1. Hỏi trên toàn hệ thống (Global)
	 * URL: POST /api/rag/global
	 */
	@PreAuthorize("@TokenSecurity.isValid()")
	@PostMapping("/global")
	public ResponseEntity<RagAnswerResponseDto> askGlobal(
			@Valid @RequestBody RagAskRequestDto ragAskRequestDto
	) {
		try {
			Long userId = getCurrentUserId();
			RagAnswerResponseDto ragAnswerResponseDto = ragService.askGlobal(userId, ragAskRequestDto.getQuestion(), ragAskRequestDto.isUseHyde());
			return ResponseEntity.ok(ragAnswerResponseDto);
		} catch (AccessDeniedException | GlobalException denied) {
			throw denied;
		} catch (Exception exception) {
			log.error("Error in askGlobal ({})", exception.getClass().getSimpleName());
			return ResponseEntity.internalServerError().build();
		}
	}

	/**
	 * 2. Hỏi trong phạm vi 1 lớp học (Class-level)
	 * URL: POST /api/rag/classes/{classId}
	 */
	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
	@PostMapping("/classes/{classId}")
	public ResponseEntity<RagAnswerResponseDto> askInClass(
			@PathVariable Long classId,
			@Valid @RequestBody RagAskRequestDto ragAskRequestDto
	) {
		try {
			Long userId = getCurrentUserId();
			RagAnswerResponseDto ragAnswerResponseDto = ragService.askInClass(userId, classId, ragAskRequestDto.getQuestion(), ragAskRequestDto.isUseHyde());
			return ResponseEntity.ok(ragAnswerResponseDto);
		} catch (AccessDeniedException | GlobalException denied) {
			throw denied;
		} catch (Exception exception) {
			log.error("Error in askInClass classId={} ({})", classId, exception.getClass().getSimpleName());
			return ResponseEntity.internalServerError().build();
		}
	}

	/**
	 * 3. Hỏi trong 1 tài liệu cụ thể (Document-level)
	 * URL: POST /api/rag/classes/{classId}/documents/{documentId}
	 */
	@PreAuthorize("@ClassSecurity.canViewDocumentInClass(#classId, #documentId)")
	@PostMapping("/classes/{classId}/documents/{documentId}")
	public ResponseEntity<RagAnswerResponseDto> askInDocument(
			@PathVariable Long classId,
			@PathVariable Long documentId,
			@Valid @RequestBody RagAskRequestDto ragAskRequestDto
	) {
		try {
			Long userId = getCurrentUserId();
			RagAnswerResponseDto ragAnswerResponseDto = ragService.askInDocument(userId, classId, documentId, ragAskRequestDto.getQuestion(), ragAskRequestDto.isUseHyde());
			return ResponseEntity.ok(ragAnswerResponseDto);
		} catch (AccessDeniedException | GlobalException denied) {
			throw denied;
		} catch (Exception exception) {
			log.error("Error in askInDocument classId={}, documentId={} ({})", classId, documentId, exception.getClass().getSimpleName());
			return ResponseEntity.internalServerError().build();
		}
	}

	/**
	 * Lấy lịch sử chat AI phạm vi Global
	 */
	@GetMapping("/global/history")
	public ResponseDTO<List<RagChatDetailProjection>> getGlobalHistory(
			@RequestParam(defaultValue = "30") int limit
	) {
		Long userId = getCurrentUserId();
		return ResponseDTO.ok(
				"Get RAG chat history successful",
				ragChatService.getHistoryDtos(userId, RagChat.Scope.GLOBAL, null, null, limit)
		);
	}

	/**
	 * Xóa lịch sử chat AI phạm vi Global
	 */
	@DeleteMapping("/global/history")
	public ResponseDTO<Void> clearGlobalHistory() {
		Long userId = getCurrentUserId();
		ragChatService.clearHistory(userId, RagChat.Scope.GLOBAL, null, null);
		return ResponseDTO.ok("Clear RAG chat history successful");
	}

	/**
	 * Lấy lịch sử chat AI phạm vi Lớp học
	 */
	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
	@GetMapping("/classes/{classId}/history")
	public ResponseDTO<List<RagChatDetailProjection>> getClassHistory(
			@PathVariable Long classId,
			@RequestParam(defaultValue = "30") int limit
	) {
		Long userId = getCurrentUserId();
		return ResponseDTO.ok(
				"Get RAG chat history successful",
				ragChatService.getHistoryDtos(userId, RagChat.Scope.CLASS, classId, null, limit)
		);
	}

	/**
	 * Xóa lịch sử chat AI phạm vi Lớp học
	 */
	@DeleteMapping("/classes/{classId}/history")
	public ResponseDTO<Void> clearClassHistory(
			@PathVariable Long classId
	) {
		Long userId = getCurrentUserId();
		ragChatService.clearHistory(userId, RagChat.Scope.CLASS, classId, null);
		return ResponseDTO.ok("Clear RAG chat history successful");
	}

	/**
	 * Lấy lịch sử chat AI phạm vi Tài liệu
	 */
	@PreAuthorize("@ClassSecurity.canViewDocumentInClass(#classId, #documentId)")
	@GetMapping("/classes/{classId}/documents/{documentId}/history")
	public ResponseDTO<List<RagChatDetailProjection>> getDocumentHistory(
			@PathVariable Long classId,
			@PathVariable Long documentId,
			@RequestParam(defaultValue = "30") int limit
	) {
		Long userId = getCurrentUserId();
		return ResponseDTO.ok(
				"Get RAG chat history successful",
				ragChatService.getHistoryDtos(userId, RagChat.Scope.DOCUMENT, classId, documentId, limit)
		);
	}

	/**
	 * Xóa lịch sử chat AI phạm vi Tài liệu
	 */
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
