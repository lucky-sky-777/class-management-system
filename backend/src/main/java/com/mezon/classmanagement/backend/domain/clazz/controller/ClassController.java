package com.mezon.classmanagement.backend.domain.clazz.controller;

import jakarta.validation.Valid;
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
@RequestMapping("/api/classes")
@RestController
public class ClassController {

	ClassService classService;
	AuthService authService;
	JwtService jwtService;

	@PreAuthorize("isAuthenticated()")
	@PostMapping
	public ResponseDTO<ClassResponseDto> createClass(
			@Valid @RequestBody CreateAndUpdateClassRequestDto createAndUpdateClassRequestDto
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		ClassResponseDto classResponseDto = classService.createClass(clientUserId, createAndUpdateClassRequestDto);

		return ResponseDTO.<ClassResponseDto>builder()
				.success(true)
				.message("Create class successful")
				.data(classResponseDto)
				.build();
	}

	@PreAuthorize("@ClassSecurity.canUpdateClass(#classId, #createAndUpdateClassRequestDto?.privacy)")
	@PatchMapping("/{classId}")
	public ResponseDTO<ClassResponseDto> updateClass(
			@PathVariable Long classId,
			@Valid @RequestBody CreateAndUpdateClassRequestDto createAndUpdateClassRequestDto
	) {
		ClassResponseDto classResponseDto = classService.updateClass(classId, createAndUpdateClassRequestDto);

		return ResponseDTO.<ClassResponseDto>builder()
				.success(true)
				.message("Update class successful")
				.data(classResponseDto)
				.build();
	}

	@PreAuthorize("@ClassSecurity.ownerOnly(#classId)")
	@DeleteMapping("/{classId}")
	public ResponseDTO<ClassIdResponseDto> deleteClass(
			@PathVariable Long classId
	) {
		ClassIdResponseDto classIdResponseDto = classService.deleteClass(classId);

		return ResponseDTO.<ClassIdResponseDto>builder()
				.success(true)
				.message("Delete class successful")
				.data(classIdResponseDto)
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

	@PreAuthorize("isAuthenticated()")
	@PostMapping("/join")
	public ResponseDTO<CreateClassUserResponseDto> joinClass(
			@RequestBody JoinClassRequestDto joinClassRequestDto
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		CreateClassUserResponseDto createClassUserResponseDto = classService.joinClass(userId, joinClassRequestDto);

		return ResponseDTO.<CreateClassUserResponseDto>builder()
				.success(true)
				.message(createClassUserResponseDto.getType().getMessage())
				.data(createClassUserResponseDto)
				.build();
	}

	@PreAuthorize("@ClassSecurity.exceptAdmin(#classId)")
	@DeleteMapping("/{classId}/leave")
	public ResponseDTO<ClassIdResponseDto> leaveClass(
			@PathVariable Long classId
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		ClassIdResponseDto classIdResponseDto = classService.leaveClass(userId, classId);

		return ResponseDTO.<ClassIdResponseDto>builder()
				.success(true)
				.message("Leave class successful")
				.data(classIdResponseDto)
				.build();
	}

	@PreAuthorize("isAuthenticated()")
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
		ClassBaseProjection classBaseProjection = classService.getClassData(classId);


		return ResponseDTO.<ClassBaseProjection>builder()
				.success(true)
				.message("Get class data successful")
				.data(classBaseProjection)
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
