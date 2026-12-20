package com.mezon.classmanagement.backend.domain.deprecated.group.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.deprecated.group.dto.CreateAndUpdateGroupRequestDto;
import com.mezon.classmanagement.backend.domain.deprecated.group.dto.GroupIdResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.group.dto.GroupResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.group.projection.GroupDetailProjection;
import com.mezon.classmanagement.backend.domain.deprecated.group.service.GroupService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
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
@RequestMapping("/api/classes/{classId}/groups")
@RestController
public class GroupController {

    GroupService groupService;

    @PreAuthorize("@ClassSecurity.manageGroup(#classId)")
    @PostMapping
    public ResponseDTO<GroupResponseDto> createGroup(
            @PathVariable Long classId,
            @RequestBody CreateAndUpdateGroupRequestDto request
    ) {
        GroupResponseDto response = groupService.createGroup(classId, request);

        return ResponseDTO.<GroupResponseDto>builder()
                .success(true)
                .message("Create group successful")
                .data(response)
                .build();
    }

    @PreAuthorize("@ClassSecurity.manageGroupData(#classId, #groupId)")
    @PatchMapping("/{groupId}")
    public ResponseDTO<GroupResponseDto> updateGroup(
            @PathVariable Long classId,
            @PathVariable Long groupId,
            @RequestBody CreateAndUpdateGroupRequestDto request
    ) {
        GroupResponseDto response = groupService.updateGroup(classId, groupId, request);

        return ResponseDTO.<GroupResponseDto>builder()
                .success(true)
                .message("Update group successful")
                .data(response)
                .build();
    }

    @PreAuthorize("@ClassSecurity.manageGroup(#classId)")
    @DeleteMapping("/{groupId}")
    public ResponseDTO<GroupIdResponseDto> deleteGroup(
            @PathVariable Long classId,
            @PathVariable Long groupId
    ) {
        GroupIdResponseDto response = groupService.deleteGroup(classId, groupId);

        return ResponseDTO.<GroupIdResponseDto>builder()
                .success(true)
                .message("Delete group successful")
                .data(response)
                .build();
    }

    @PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
    @GetMapping
    public ResponseDTO<List<GroupDetailProjection>> getGroups(
            @PathVariable Long classId
    ) {
        List<GroupDetailProjection> response = groupService.getGroups(classId);

        return ResponseDTO.<List<GroupDetailProjection>>builder()
                .success(true)
                .message("Get groups successful")
                .data(response)
                .build();
    }

}