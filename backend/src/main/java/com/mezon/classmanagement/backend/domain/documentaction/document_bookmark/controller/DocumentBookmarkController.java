package com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.service.DocumentBookmarkService;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionProjection;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/document-bookmarks")
@RestController
public class DocumentBookmarkController {

	DocumentBookmarkService documentBookmarkService;

	AuthService authService;
	JwtService jwtService;

	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@PostMapping("/documents/{documentId}")
	public ResponseDTO<Void> saveOrUnsave(
			@PathVariable Long documentId
	) {
		Authentication authentication = authService.getAuthentication();
		Long creatorUserId = jwtService.extractUserIdFromAuthentication(authentication);

		documentBookmarkService.saveOrUnsave(creatorUserId, documentId);

		return ResponseDTO.ok("Successful");
	}

	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping("/documents/{documentId}")
	public ResponseDTO<List<DocumentActionProjection>> getListByDocument(
			@PathVariable Long documentId
	) {
		List<DocumentActionProjection> response = documentBookmarkService.getListByDocument(documentId);

		return ResponseDTO.ok(
				"Get document bookmark list by document successful",
				response
		);
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@GetMapping("/users/current")
	public ResponseDTO<List<DocumentActionProjection>> getListByCurrentUser() {
		Authentication authentication = authService.getAuthentication();
		Long creatorUserId = jwtService.extractUserIdFromAuthentication(authentication);

		List<DocumentActionProjection> response = documentBookmarkService.getListByUser(creatorUserId);

		return ResponseDTO.ok(
				"Get document bookmark list by current user successful",
				response
		);
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@GetMapping("/users/current/documents")
	public ResponseDTO<List<DocumentDetailProjection>> getBookmarkedDocumentsByCurrentUser() {
		Authentication authentication = authService.getAuthentication();
		Long creatorUserId = jwtService.extractUserIdFromAuthentication(authentication);

		List<DocumentDetailProjection> response = documentBookmarkService.getBookmarkedDocumentsByUser(creatorUserId);

		return ResponseDTO.ok(
				"Get bookmarked documents by current user successful",
				response
		);
	}

}
