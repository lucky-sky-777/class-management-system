package com.mezon.classmanagement.backend.domain.deprecated.point.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.deprecated.point.dto.CreatePointRequestDto;
import com.mezon.classmanagement.backend.domain.deprecated.point.dto.GetPointRequestDto;
import com.mezon.classmanagement.backend.domain.deprecated.point.dto.MonthPointRankingResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.point.dto.PointIdResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.point.dto.PointResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.point.dto.WeekPointRankingResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.point.projection.PointDetailProjection;
import com.mezon.classmanagement.backend.domain.deprecated.point.service.PointService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/classes/{classId}/points")
@RestController
public class PointController {

	AuthService authService;
	JwtService jwtService;

	PointService pointService;

	@PreAuthorize("@ClassSecurity.managePoint(#classId)")
	@PostMapping("/groups/{groupId}")
	public ResponseDTO<PointResponseDto> create(
			@PathVariable Long classId,
			@PathVariable Long groupId,
			@RequestBody CreatePointRequestDto request
	) {
		Authentication authentication = authService.getAuthentication();
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);

		PointResponseDto response = pointService.create(classId, groupId, userId, request);

		return ResponseDTO.<PointResponseDto>builder()
				.success(true)
				.message("Create point successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.managePoint(#classId)")
	@DeleteMapping("/{pointId}")
	public ResponseDTO<PointIdResponseDto> delete(
			@PathVariable Long classId,
			@PathVariable Long pointId
	) {
		PointIdResponseDto response = pointService.delete(classId, pointId);

		return ResponseDTO.<PointIdResponseDto>builder()
				.success(true)
				.message("Delete point successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@GetMapping
	public ResponseDTO<List<PointDetailProjection>> getByClass(
			@PathVariable Long classId,
			@ModelAttribute GetPointRequestDto request
	) {
		List<PointDetailProjection> response = pointService.getByClass(classId, request);

		return ResponseDTO.<List<PointDetailProjection>>builder()
				.success(true)
				.message("Get points by class successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@GetMapping("/groups/{groupId}")
	public ResponseDTO<List<PointDetailProjection>> getByGroup(
			@PathVariable Long classId,
			@PathVariable Long groupId,
			@ModelAttribute GetPointRequestDto request
	) {
		List<PointDetailProjection> response = pointService.getByGroup(classId, groupId, request);

		return ResponseDTO.<List<PointDetailProjection>>builder()
				.success(true)
				.message("Get points by class successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@GetMapping("/week-ranking")
	public ResponseDTO<List<WeekPointRankingResponseDto>> getWeekRanking(
			@PathVariable Long classId,
			@ModelAttribute GetPointRequestDto request
	) {
		List<WeekPointRankingResponseDto> response = pointService.getWeekRanking(classId, request);

		return ResponseDTO.<List<WeekPointRankingResponseDto>>builder()
				.success(true)
				.message("Get week point ranking successful")
				.data(response)
				.build();
	}

	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@GetMapping("/month-ranking")
	public ResponseDTO<List<MonthPointRankingResponseDto>> getMonthRanking(
			@PathVariable Long classId,
			@ModelAttribute GetPointRequestDto request
	) {
		List<MonthPointRankingResponseDto> response = pointService.getMonthRanking(classId, request);

		return ResponseDTO.<List<MonthPointRankingResponseDto>>builder()
				.success(true)
				.message("Get month point ranking successful")
				.data(response)
				.build();
	}

}