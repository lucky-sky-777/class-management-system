package com.mezon.classmanagement.backend.domain.classuser.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.classuser.dto.ClassUserIdResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.ClassUserResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.CreateClassUserRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserDetailProjection;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.common.security.ClassResourceAccess;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/classes/{classId}/members")
@RestController
public class ClassUserController {

	ClassUserService classUserService;
	AuthService authService;
	JwtService jwtService;
	ClassResourceAccess resources;

	public record MyAccess(Long user_id, boolean manage_document, boolean manage_directory, boolean manage_member,
						   boolean class_admin, List<Long> led_group_ids) {}

	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
	@GetMapping("/me/access")
	public ResponseDTO<MyAccess> myAccess(@PathVariable Long classId) {
		Long userId = jwtService.extractUserIdFromAuthentication(authService.getAuthentication());
		var access = classUserService.findAccessByClassIdAndUserId(classId, userId);
		return ResponseDTO.<MyAccess>builder().success(true).data(new MyAccess(
				ClassAccessPolicy.active(access) ? userId : null,
				ClassAccessPolicy.grants(access, ClassPermission.MANAGE_DOCUMENT),
				ClassAccessPolicy.grants(access, ClassPermission.MANAGE_DIRECTORY),
				ClassAccessPolicy.grants(access, ClassPermission.MANAGE_MEMBER),
				access != null && access.getRole() == ClassRole.CLASS_ADMIN,
				access != null && access.getRole() == ClassRole.CLASS_MEMBER ? resources.ledGroups(classId, userId) : List.of()
		)).build();
	}

	@PreAuthorize("@ClassSecurity.manageMember(#classId)")
	@PostMapping
	public ResponseDTO<ClassUserResponseDto> createClassUser(
			@PathVariable Long classId,
			@RequestBody CreateClassUserRequestDto createClassUserRequestDto
	) {
		ClassUserResponseDto classUserResponseDto = classUserService.createClassUser(classId, createClassUserRequestDto, ClassRole.CLASS_MEMBER);

		return ResponseDTO.<ClassUserResponseDto>builder()
				.success(true)
				.message("Create class user successful")
				.data(classUserResponseDto)
				.build();
	}

//	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
//	@PatchMapping("/{userId}/role")
//	public ResponseDTO<ClassUserResponseDto> updateClassUserRole(
//			@PathVariable Long classId,
//			@PathVariable Long userId,
//			@RequestBody UpdateClassUserRoleRequestDto request
//	) {
//		ClassUserResponseDto response = classUserService.updateClassUserRole(classId, userId, request);
//
//		return ResponseDTO.<ClassUserResponseDto>builder()
//				.success(true)
//				.message("Update class user role successful")
//				.data(response)
//				.build();
//	}
//
//	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
//	@PatchMapping("/{userId}/permissions")
//	public ResponseDTO<ClassUserResponseDto> updateClassUserPermissions(
//			@PathVariable Long classId,
//			@PathVariable Long userId,
//			@RequestBody UpdateClassUserPermissionsRequestDto request
//	) {
//		ClassUserResponseDto response = classUserService.updateClassUserPermissions(classId, userId, request);
//
//		return ResponseDTO.<ClassUserResponseDto>builder()
//				.success(true)
//				.message("Update class user permissions successful")
//				.data(response)
//				.build();
//	}

	@PreAuthorize("@ClassSecurity.manageMember(#classId)")
	@DeleteMapping("/{userId}")
	public ResponseDTO<ClassUserIdResponseDto> deleteClassUser(
			@PathVariable Long classId,
			@PathVariable Long userId
	) {
		ClassUserIdResponseDto classUserIdResponseDto = classUserService.deleteClassUser(classId, userId);

		return ResponseDTO.<ClassUserIdResponseDto>builder()
				.success(true)
				.message("Delete class user successful")
				.data(classUserIdResponseDto)
				.build();
	}

	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@GetMapping
	public ResponseDTO<List<ClassUserDetailProjection>> getClassUsers(
			@PathVariable Long classId
	) {
		List<ClassUserDetailProjection> response = classUserService.getClassUsers(classId);

		return ResponseDTO.<List<ClassUserDetailProjection>>builder()
				.success(true)
				.message("Get class users successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@GetMapping("/ungrouped")
	public ResponseDTO<List<ClassUserDetailProjection>> getUngroupedClassUsers(
			@PathVariable Long classId
	) {
		List<ClassUserDetailProjection> response = classUserService.getUngroupedClassUsers(classId);

		return ResponseDTO.<List<ClassUserDetailProjection>>builder()
				.success(true)
				.message("Get ungrouped class users successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@GetMapping("/unseated")
	public ResponseDTO<List<ClassUserDetailProjection>> getUnseatedClassUsers(
			@PathVariable Long classId
	) {
		List<ClassUserDetailProjection> response = classUserService.getUnseatedClassUsers(classId);

		return ResponseDTO.<List<ClassUserDetailProjection>>builder()
				.success(true)
				.message("Get unseated class users successful")
				.data(response)
				.build();
	}

}