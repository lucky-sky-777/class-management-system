package com.mezon.classmanagement.backend.domain.clazz.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.classuser.dto.response.CreateClassUserResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.dto.ClassResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.dto.classid.ClassIdResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.dto.createandupdate.CreateAndUpdateClassRequestDto;
import com.mezon.classmanagement.backend.domain.clazz.dto.join.JoinClassRequestDto;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassBaseProjection;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassDetailProjection;
import com.mezon.classmanagement.backend.domain.clazz.service.ClassService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
@RequestMapping("/api/classes")
@RestController
public class ClassController {

	ClassService classService;
	AuthService authService;
	JwtService jwtService;

	@PreAuthorize("@TokenSecurity.isValid()")
	@PostMapping
	public ResponseEntity<ResponseDTO<ClassResponseDto>> createClass(
			@Valid @RequestBody CreateAndUpdateClassRequestDto request
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		ClassResponseDto response = classService.createClass(clientUserId, request);

		return ResponseEntity
				.status(HttpStatus.CREATED)
				.body(ResponseDTO.<ClassResponseDto>builder()
						.success(true)
						.code(HttpStatus.CREATED.value())
						.message("Create class successful")
						.data(response)
						.build());
	}

	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
	@PatchMapping("/{classId}")
	public ResponseDTO<ClassResponseDto> updateClass(
			@PathVariable Long classId,
			@Valid @RequestBody CreateAndUpdateClassRequestDto request
	) {
		ClassResponseDto response = classService.updateClass(classId, request);

		return ResponseDTO.<ClassResponseDto>builder()
				.success(true)
				.message("Update class successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
	@DeleteMapping("/{classId}")
	public ResponseDTO<ClassIdResponseDto> deleteClass(
			@PathVariable Long classId
	) {
		ClassIdResponseDto response = classService.deleteClass(classId);

		return ResponseDTO.<ClassIdResponseDto>builder()
				.success(true)
				.message("Delete class successful")
				.data(response)
				.build();
	}

//	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
//	@PostMapping("/{classId}/members")
//	public ResponseDTO<ClassUserResponseDto> addClassMember(
//			@PathVariable Long classId,
//			@RequestBody CreateClassUserRequestDto request
//	) {
//		ClassUserResponseDto response = classService.createClassUser(classId, request, ClassUser.Role.CLASS_MEMBER);
//
//		return ResponseDTO.<ClassUserResponseDto>builder()
//				.success(true)
//				.message("Create class user successful")
//				.data(response)
//				.build();
//	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@PostMapping("/join")
	public ResponseDTO<CreateClassUserResponseDto> joinClass(
			@Valid @RequestBody JoinClassRequestDto request
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		CreateClassUserResponseDto response = classService.joinClass(userId, request);

		return ResponseDTO.<CreateClassUserResponseDto>builder()
				.success(true)
				.message(response.getType().getMessage())
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.exceptAdmin(#classId)")
	@DeleteMapping("/{classId}/leave")
	public ResponseDTO<ClassIdResponseDto> leaveClass(
			@PathVariable Long classId
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		ClassIdResponseDto response = classService.leaveClass(userId, classId);

		return ResponseDTO.<ClassIdResponseDto>builder()
				.success(true)
				.message("Leave class successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@GetMapping
	public ResponseDTO<List<ClassDetailProjection>> getJoinedClasses() {
		Authentication authentication = authService.getAuthentication();
		Long currentUserId = jwtService.extractUserIdFromAuthentication(authentication);

		List<ClassDetailProjection> response = classService.getJoinedClasses(currentUserId);

		return ResponseDTO.<List<ClassDetailProjection>>builder()
				.success(true)
				.message("Get joined classes successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@GetMapping("/{classId}/data")
	public ResponseDTO<ClassBaseProjection> getClassData(
			@PathVariable Long classId
	) {
		ClassBaseProjection response = classService.getClassData(classId);

		return ResponseDTO.<ClassBaseProjection>builder()
				.success(true)
				.message("Get class data successful")
				.data(response)
				.build();
	}

//	@GetMapping("/{classId}/privacy")
//	public ResponseDTO<ClassPrivacyResponseDto> getClassPrivacy(
//			@PathVariable Long classId
//	) {
//		ClassPrivacyResponseDto response = classService.getPrivacy(classId);
//
//		return ResponseDTO.<ClassPrivacyResponseDto>builder()
//				.success(true)
//				.message("Get class privacy successful")
//				.data(response)
//				.build();
//	}

}