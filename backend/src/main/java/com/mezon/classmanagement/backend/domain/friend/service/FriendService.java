package com.mezon.classmanagement.backend.domain.friend.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.FriendExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendSummaryResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatusResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.MutualFriendResponseDto;
import com.mezon.classmanagement.backend.domain.friend.entity.Friend;
import com.mezon.classmanagement.backend.domain.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.mapper.FriendMapper;
import com.mezon.classmanagement.backend.domain.friend.projection.FriendWithUserProjection;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class FriendService {

    private static final int MAX_BATCH_STATUS_SIZE = 200;

    FriendRepository friendRepository;
    FollowerRepository followerRepository;
    FollowingRepository followingRepository;

    UserService userService;
    FriendRelationHelper friendRelationHelper;
    FriendMapper friendMapper;

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#userId)")
    public Page<FriendResponseDto> getFriendList(Long userId, String query, Pageable pageable) {
        return getFriendList(userId, userId, query, pageable);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public Page<FriendResponseDto> getFriendList(Long clientUserId, Long targetUserId, String query, Pageable pageable) {
        userService.throwIfNotExistsById(targetUserId);

        Page<FriendWithUserProjection> page;
        if (query != null && !query.trim().isEmpty()) {
            page = friendRepository.searchFriends(targetUserId, query.trim(), pageable);
        } else {
            page = friendRepository.findFriendsByUserId(targetUserId, pageable);
        }

        List<Long> friendUserIds = page.getContent().stream()
                .map(FriendWithUserProjection::getFriendId)
                .toList();

        Map<Long, FriendshipStatus> statusMap = friendRelationHelper.resolveStatuses(clientUserId, friendUserIds);
        Map<Long, Long> mutualCountMap = friendRelationHelper.resolveMutualFriendCounts(clientUserId, friendUserIds);

        return page.map(friend -> {
            FriendResponseDto friendResponseDto = friendMapper.toFriendResponseDto(friend);
            if (friendResponseDto != null && friendResponseDto.getFriend() != null) {
                Long otherUserId = friendResponseDto.getFriend().getId();
                FriendshipStatus status = statusMap.getOrDefault(otherUserId, FriendshipStatus.NONE);
                FriendRelationHelper.sanitizePii(friendResponseDto.getFriend(), clientUserId, status);
                friendResponseDto.setRelationshipStatus(status);
                friendResponseDto.setMutualFriendCount(mutualCountMap.getOrDefault(otherUserId, 0L));
            }

            return friendResponseDto;
        });
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public FriendshipStatusResponseDto getFriendshipStatus(Long clientUserId, Long targetUserId) {
        if (clientUserId.equals(targetUserId)) {
            return FriendshipStatusResponseDto.builder()
                    .targetUserId(targetUserId)
                    .status(FriendshipStatus.SELF)
                    .build();
        }

        FriendshipStatus friendshipStatus = friendRelationHelper.resolveStatuses(clientUserId, List.of(targetUserId))
                .getOrDefault(targetUserId, FriendshipStatus.NONE);
        return FriendshipStatusResponseDto.builder()
                .targetUserId(targetUserId)
                .status(friendshipStatus)
                .build();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public Map<Long, FriendshipStatus> getBatchFriendshipStatus(Long clientUserId, List<Long> targetUserIds) {
        if (targetUserIds == null || targetUserIds.isEmpty()) {
            return Map.of();
        }
        if (targetUserIds.size() > MAX_BATCH_STATUS_SIZE) {
            throw new GlobalException(
                    GlobalException.Type.INVALID_REQUEST,
                    FriendExceptionMessage.BATCH_TOO_LARGE.formatted(MAX_BATCH_STATUS_SIZE)
            );
        }

        return friendRelationHelper.resolveStatuses(clientUserId, targetUserIds);
    }

    @Transactional(readOnly = true)
    public FriendSummaryResponseDto getSummary(Long targetUserId) {
        userService.throwIfNotExistsById(targetUserId);

        Long friendCount = friendRepository.countByUser1_IdOrUser2_Id(targetUserId, targetUserId);
        Long followerCount = followerRepository.countByUser_Id(targetUserId);
        Long followingCount = followingRepository.countByUser_Id(targetUserId);

        return FriendSummaryResponseDto.builder()
                .friendCount(friendCount)
                .followerCount(followerCount)
                .followingCount(followingCount)
                .build();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public MutualFriendResponseDto getMutualFriends(Long clientUserId, Long targetUserId) {
        userService.throwIfNotExistsById(targetUserId);

        List<UserProfileProjection> mutualUsers = friendRepository.findMutualFriends(clientUserId, targetUserId);
        List<UserResponseDto> dtoList = mutualUsers.stream()
                .map(friendMapper::toUserResponseDto)
                .toList();

        return MutualFriendResponseDto.builder()
                .mutualCount((long) dtoList.size())
                .mutualFriends(dtoList)
                .build();
    }

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and #clientUserId != #friendUserId")
    public void unfriend(Long clientUserId, Long friendUserId) {
        friendRepository.lockPair(clientUserId, friendUserId);
        Long minimumUserId = Math.min(clientUserId, friendUserId);
        Long maximumUserId = Math.max(clientUserId, friendUserId);

        Friend friend = friendRepository.findByUser1_IdAndUser2_Id(minimumUserId, maximumUserId)
                .orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, FriendExceptionMessage.FRIENDSHIP_NOT_FOUND));

        friendRepository.delete(friend);

        // Also remove client user's follow of friend user to break mutual follow
        followingRepository.findByUser_IdAndFollowing_Id(clientUserId, friendUserId)
                .ifPresent(followingRepository::delete);
        followerRepository.findByUser_IdAndFollower_Id(friendUserId, clientUserId)
                .ifPresent(followerRepository::delete);
    }

}
