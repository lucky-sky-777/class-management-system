package com.mezon.classmanagement.backend.domain.deprecated.attendance.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.domain.deprecated.attendance.dto.AttendanceRequestDto;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.entity.GroupUser;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.service.GroupUserService;
import com.mezon.classmanagement.backend.domain.deprecated.seat.dto.ClassSeatResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.seat.service.SeatService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class AttendanceService {

	/**
	 * Service
	 */

	GroupUserService groupUserService;
	SeatService seatService;

	@Transactional
	@PreAuthorize("@ClassSecurity.adminOnly(#classId) and @ClassResourceAccess.group(#classId, #groupId) and @ClassResourceAccess.member(#classId, #request.userId)")
	public ClassSeatResponseDto attend(Long classId, Long groupId, AttendanceRequestDto request) {
		GroupUser currentGroupUser = groupUserService.findByClassIdAndGroupIdAndUserIdOrThrow(classId, groupId, request.getUserId());

		currentGroupUser.setAttendanceStatus(request.getAttendanceStatus());

		groupUserService.save(currentGroupUser);

		return seatService.get(classId);
	}

}