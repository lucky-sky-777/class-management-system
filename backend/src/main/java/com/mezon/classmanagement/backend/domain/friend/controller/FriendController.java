package com.mezon.classmanagement.backend.domain.friend.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.friend.dto.BatchFriendshipStatusRequestDto;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendSummaryResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatusResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.MutualFriendResponseDto;
import com.mezon.classmanagement.backend.domain.friend.service.FriendService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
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
import java.util.Map;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/friends")
@RestController
public class FriendController {

    FriendService friendService;
    AuthService authService;
    JwtService jwtService;

    @GetMapping
    public ResponseDTO<Page<FriendResponseDto>> getMyFriendList(
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        Long clientUserId = getClientUserId();
        Page<FriendResponseDto> response = friendService.getFriendList(clientUserId, clientUserId, query, pageable);

        return ResponseDTO.ok("Fetch friend list successfully", response);
    }

    @GetMapping("/users/{userId}")
    public ResponseDTO<Page<FriendResponseDto>> getUserFriendList(
            @PathVariable Long userId,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        Long clientUserId = getClientUserId();
        Page<FriendResponseDto> response = friendService.getFriendList(clientUserId, userId, query, pageable);

        return ResponseDTO.ok("Fetch user friend list successfully", response);
    }

    @GetMapping("/status/{targetUserId}")
    public ResponseDTO<FriendshipStatusResponseDto> getFriendshipStatus(
            @PathVariable Long targetUserId
    ) {
        Long clientUserId = getClientUserId();
        FriendshipStatusResponseDto friendshipStatusResponseDto = friendService.getFriendshipStatus(clientUserId, targetUserId);

        return ResponseDTO.ok("Fetch friendship status successfully", friendshipStatusResponseDto);
    }

    @PostMapping("/status/batch")
    public ResponseDTO<Map<Long, FriendshipStatus>> getBatchFriendshipStatus(
            @RequestBody BatchFriendshipStatusRequestDto batchFriendshipStatusRequestDto
    ) {
        Long clientUserId = getClientUserId();
        List<Long> userIds = batchFriendshipStatusRequestDto != null ? batchFriendshipStatusRequestDto.getUserIds() : List.of();
        Map<Long, FriendshipStatus> response = friendService.getBatchFriendshipStatus(clientUserId, userIds);

        return ResponseDTO.ok("Fetch batch friendship status successfully", response);
    }

    @GetMapping("/summary")
    public ResponseDTO<FriendSummaryResponseDto> getSummary() {
        Long clientUserId = getClientUserId();
        FriendSummaryResponseDto friendSummaryResponseDto = friendService.getSummary(clientUserId);

        return ResponseDTO.ok("Fetch friend summary successfully", friendSummaryResponseDto);
    }

    @GetMapping("/summary/users/{userId}")
    public ResponseDTO<FriendSummaryResponseDto> getUserSummary(
            @PathVariable Long userId
    ) {
        FriendSummaryResponseDto friendSummaryResponseDto = friendService.getSummary(userId);

        return ResponseDTO.ok("Fetch user friend summary successfully", friendSummaryResponseDto);
    }

    @GetMapping("/mutual/{targetUserId}")
    public ResponseDTO<MutualFriendResponseDto> getMutualFriends(
            @PathVariable Long targetUserId
    ) {
        Long clientUserId = getClientUserId();
        MutualFriendResponseDto mutualFriendResponseDto = friendService.getMutualFriends(clientUserId, targetUserId);

        return ResponseDTO.ok("Fetch mutual friends successfully", mutualFriendResponseDto);
    }

    @DeleteMapping("/{targetUserId}")
    public ResponseDTO<Void> unfriend(
            @PathVariable Long targetUserId
    ) {
        Long clientUserId = getClientUserId();
        friendService.unfriend(clientUserId, targetUserId);

        return ResponseDTO.ok("Unfriended successfully");
    }

    private Long getClientUserId() {
        Authentication authentication = authService.getAuthentication();
        return jwtService.extractUserIdFromAuthentication(authentication);
    }

}
