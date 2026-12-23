package com.mezon.classmanagement.backend.domain.directory.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.directory.dto.CreateDirectoryRequestDto;
import com.mezon.classmanagement.backend.domain.directory.dto.DirectoryResponseDto;
import com.mezon.classmanagement.backend.domain.directory.dto.UpdateDirectoryRequestDto;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectoryDetailProjection;
import com.mezon.classmanagement.backend.domain.directory.service.DirectoryService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/classes/{classId}/directories")
//@RequestMapping("/api/directories")
@RestController
public class DirectoryController {

	AuthService authService;
	JwtService jwtService;

	DirectoryService directoryService;

	@PreAuthorize("@ClassSecurity.manageDirectory(#classId)")
	@PostMapping
	//@PostMapping("/classes/{classId}")
	public ResponseDTO<DirectoryResponseDto> create(
			@PathVariable Long classId,
			@RequestBody CreateDirectoryRequestDto createDirectoryRequestDto
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		DirectoryResponseDto directoryResponseDto = directoryService.create(classId, userId, createDirectoryRequestDto);

		return ResponseDTO.ok(
				"Create directory successful",
				directoryResponseDto
		);
	}

	@PreAuthorize("@ClassSecurity.manageDirectoryItem(#classId, #directoryId)")
	@PatchMapping("/{directoryId}")
	public ResponseDTO<DirectoryResponseDto> update(
			@PathVariable Long classId,
			@PathVariable Long directoryId,
			@RequestBody UpdateDirectoryRequestDto updateDirectoryRequestDto
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		DirectoryResponseDto directoryResponseDto = directoryService.update(classId, directoryId, userId, updateDirectoryRequestDto);

		return ResponseDTO.ok(
				"Update directory successful",
				directoryResponseDto
		);
	}

	@PreAuthorize("@ClassSecurity.manageDirectoryItem(#classId, #directoryId)")
	@DeleteMapping("/{directoryId}")
	public ResponseDTO<Void> delete(
			@PathVariable Long classId,
			@PathVariable Long directoryId
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		directoryService.delete(classId, directoryId, userId);

		return ResponseDTO.ok(
				"Delete directory successful"
		);
	}

	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
	@GetMapping
	//@GetMapping("/classes/{classId}")
	public ResponseDTO<List<DirectoryDetailProjection>> getList(
			@PathVariable Long classId
	) {
		List<DirectoryDetailProjection> response = directoryService.getList(classId);

		return ResponseDTO.ok(
				"Get directory list successful",
				response
		);
	}

}