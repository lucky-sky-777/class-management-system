package com.mezon.classmanagement.backend.domain.friend.follower.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.FriendExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.follower.dto.FollowerResponseDto;
import com.mezon.classmanagement.backend.domain.friend.follower.entity.Follower;
import com.mezon.classmanagement.backend.domain.friend.follower.mapper.FollowerMapper;
import com.mezon.classmanagement.backend.domain.friend.follower.projection.FollowerWithUserProjection;
import com.mezon.classmanagement.backend.domain.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain.friend.service.FriendRelationHelper;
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
public class FollowerService {

    FollowerRepository followerRepository;
    FollowingRepository followingRepository;
    FriendRepository friendRepository;

    UserService userService;
    FriendRelationHelper friendRelationHelper;
    FollowerMapper followerMapper;

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and #clientUserId != #followerUserId")
    public void removeFollower(Long clientUserId, Long followerUserId) {
        friendRepository.lockPair(clientUserId, followerUserId);
        Follower follower = followerRepository.findByUser_IdAndFollower_Id(clientUserId, followerUserId)
                .orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, FriendExceptionMessage.FOLLOWER_NOT_FOUND));

        followerRepository.delete(follower);
        followingRepository.deleteByUser_IdAndFollowing_Id(followerUserId, clientUserId);

        // If they were friends, removing follower breaks mutual follow, so remove friend record
        Long minimumUserId = Math.min(clientUserId, followerUserId);
        Long maximumUserId = Math.max(clientUserId, followerUserId);

        friendRepository.findByUser1_IdAndUser2_Id(minimumUserId, maximumUserId)
                .ifPresent(friendRepository::delete);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#userId)")
    public Page<FollowerResponseDto> getFollowerList(Long userId, Pageable pageable) {
        return getFollowerList(userId, userId, pageable);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public Page<FollowerResponseDto> getFollowerList(Long clientUserId, Long userId, Pageable pageable) {
        userService.throwIfNotExistsById(userId);
        Page<FollowerWithUserProjection> page = followerRepository.findByUser_Id(userId, pageable);

        List<Long> requesterIds = page.getContent().stream()
                .map(FollowerWithUserProjection::getFollowerId)
                .toList();
        Map<Long, FriendshipStatus> statusMap = friendRelationHelper.resolveStatuses(clientUserId, requesterIds);
        Map<Long, Long> mutualCountMap = friendRelationHelper.resolveMutualFriendCounts(clientUserId, requesterIds);

        return page.map(follower -> {
            FollowerResponseDto followerResponseDto = followerMapper.toFollowerResponseDto(follower);
            if (followerResponseDto != null) {
                Long reqId = follower.getFollowerId();
                FriendshipStatus status = statusMap.getOrDefault(reqId, FriendshipStatus.NONE);
                FriendRelationHelper.sanitizePii(followerResponseDto.getRequester(), clientUserId, status);
                followerResponseDto.setRelationshipStatus(status);
                followerResponseDto.setMutualFriendCount(mutualCountMap.getOrDefault(reqId, 0L));
            }
            return followerResponseDto;
        });
    }

    @Transactional(readOnly = true)
    public Long countFollower(Long userId) {
        return followerRepository.countByUser_Id(userId);
    }

}
