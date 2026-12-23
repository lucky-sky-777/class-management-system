package com.mezon.classmanagement.backend.domain.classuser.classuser_request.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.security.annotation.Public;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.dto.ClassUserRequestIdResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.projection.ClassUserRequestDetailProjection;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.service.ClassUserRequestService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/classes/{classId}/join-class-requests")
@RestController
public class ClassUserRequestController_Refactor {

	AuthService authService;
	JwtService jwtService;

	ClassUserRequestService classUserRequestService;

	@PreAuthorize("@ClassSecurity.manageMember(#classId)")
	@PatchMapping("/{joinClassRequestId}/approve")
	public ResponseDTO<ClassUserRequestIdResponseDto> approve(
			@PathVariable Long classId,
			@PathVariable Long joinClassRequestId
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		ClassUserRequestIdResponseDto classUserRequestIdResponseDto = classUserRequestService.approve(classId, userId, joinClassRequestId);

		return ResponseDTO.<ClassUserRequestIdResponseDto>builder()
				.success(true)
				.message("Approve join class request successful")
				.data(classUserRequestIdResponseDto)
				.build();
	}

	@PreAuthorize("@ClassSecurity.manageMember(#classId)")
	@PatchMapping("/{joinClassRequestId}/reject")
	public ResponseDTO<ClassUserRequestIdResponseDto> reject(
			@PathVariable Long classId,
			@PathVariable Long joinClassRequestId
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		ClassUserRequestIdResponseDto classUserRequestIdResponseDto = classUserRequestService.reject(classId, userId, joinClassRequestId);

		return ResponseDTO.<ClassUserRequestIdResponseDto>builder()
				.success(true)
				.message("Reject join class request successful")
				.data(classUserRequestIdResponseDto)
				.build();
	}

	@Public
	@PatchMapping("/{joinClassRequestId}/cancel")
	public ResponseDTO<ClassUserRequestIdResponseDto> cancel(
			@PathVariable Long classId,
			@PathVariable Long joinClassRequestId
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		ClassUserRequestIdResponseDto classUserRequestIdResponseDto = classUserRequestService.cancel(classId, userId, joinClassRequestId);

		return ResponseDTO.<ClassUserRequestIdResponseDto>builder()
				.success(true)
				.message("Cancel join class request successful")
				.data(classUserRequestIdResponseDto)
				.build();
	}

	@PreAuthorize("@ClassSecurity.manageMember(#classId)")
	@GetMapping
	public ResponseDTO<List<ClassUserRequestDetailProjection>> getListByClass(
			@PathVariable Long classId
	) {
		List<ClassUserRequestDetailProjection> response = classUserRequestService.getListByClass(classId);

		return ResponseDTO.<List<ClassUserRequestDetailProjection>>builder()
				.success(true)
				.message("Get join class request list by class successful")
				.data(response)
				.build();
	}

	@Public
	@GetMapping("/me")
	public ResponseDTO<List<ClassUserRequestDetailProjection>> getListByCreator(@PathVariable Long classId) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		List<ClassUserRequestDetailProjection> response = classUserRequestService.getListByCreator(userId, classId);

		return ResponseDTO.<List<ClassUserRequestDetailProjection>>builder()
				.success(true)
				.message("Get join class request list by creator successful")
				.data(response)
				.build();
	}

}