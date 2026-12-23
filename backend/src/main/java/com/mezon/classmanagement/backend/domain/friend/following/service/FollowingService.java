package com.mezon.classmanagement.backend.domain.friend.following.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.FriendExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatusResponseDto;
import com.mezon.classmanagement.backend.domain.friend.entity.Friend;
import com.mezon.classmanagement.backend.domain.friend.follower.entity.Follower;
import com.mezon.classmanagement.backend.domain.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain.friend.following.dto.FollowingResponseDto;
import com.mezon.classmanagement.backend.domain.friend.following.entity.Following;
import com.mezon.classmanagement.backend.domain.friend.following.mapper.FollowingMapper;
import com.mezon.classmanagement.backend.domain.friend.following.projection.FollowingWithUserProjection;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain.friend.service.FriendRelationHelper;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class FollowingService {

    FollowingRepository followingRepository;
    FollowerRepository followerRepository;
    FriendRepository friendRepository;

    UserService userService;
    FriendRelationHelper friendRelationHelper;
    FollowingMapper followingMapper;

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and #clientUserId != #targetUserId")
    public FriendshipStatusResponseDto follow(Long clientUserId, Long targetUserId) {
        friendRepository.lockPair(clientUserId, targetUserId);
        if (clientUserId.equals(targetUserId)) {
            throw new GlobalException(GlobalException.Type.INVALID_REQUEST, FriendExceptionMessage.SELF_FOLLOW);
        }

        User clientUser = userService.findByIdOrThrow(clientUserId);
        User targetUser = userService.findByIdOrThrow(targetUserId);

        if (targetUser.getStatus() == User.Status.BANNED) {
            throw new GlobalException(GlobalException.Type.INVALID_REQUEST, FriendExceptionMessage.BANNED_USER);
        }

        if (followingRepository.existsByUser_IdAndFollowing_Id(clientUserId, targetUserId)) {
            throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, FriendExceptionMessage.ALREADY_FOLLOWING);
        }

        try {
            Following following = Following.builder()
                    .user(clientUser)
                    .following(targetUser)
                    .build();
            followingRepository.save(following);

            Follower follower = Follower.builder()
                    .user(targetUser)
                    .follower(clientUser)
                    .build();
            followerRepository.save(follower);
        } catch (DataIntegrityViolationException dataIntegrityViolationException) {
            throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, FriendExceptionMessage.ALREADY_FOLLOWING, dataIntegrityViolationException);
        }

        // Check if targetUser is already following clientUser (Mutual Follow)
        boolean isMutual = followingRepository.existsByUser_IdAndFollowing_Id(targetUserId, clientUserId);
        if (isMutual) {
            Long minimumUserId = Math.min(clientUserId, targetUserId);
            Long maximumUserId = Math.max(clientUserId, targetUserId);

            if (!friendRepository.existsByUser1_IdAndUser2_Id(minimumUserId, maximumUserId)) {
                User firstUser = clientUserId < targetUserId ? clientUser : targetUser;
                User secondUser = clientUserId < targetUserId ? targetUser : clientUser;

                Friend friend = Friend.builder()
                        .user1(firstUser)
                        .user2(secondUser)
                        .build();
                friendRepository.save(friend);
            }

            return FriendshipStatusResponseDto.builder()
                    .targetUserId(targetUserId)
                    .status(FriendshipStatus.FRIEND)
                    .build();
        }

        return FriendshipStatusResponseDto.builder()
                .targetUserId(targetUserId)
                .status(FriendshipStatus.FOLLOWING)
                .build();
    }

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and #clientUserId != #targetUserId")
    public void unfollow(Long clientUserId, Long targetUserId) {
        friendRepository.lockPair(clientUserId, targetUserId);
        friendRepository.lockPair(clientUserId, targetUserId);
        Following following = followingRepository.findByUser_IdAndFollowing_Id(clientUserId, targetUserId)
                .orElseThrow(() -> new GlobalException(GlobalException.Type.NOT_EXISTS, FriendExceptionMessage.NOT_FOLLOWING));

        followingRepository.delete(following);
        followerRepository.deleteByUser_IdAndFollower_Id(targetUserId, clientUserId);

        // If they were friends, mutual follow is now broken, so remove friend record
        Long minimumUserId = Math.min(clientUserId, targetUserId);
        Long maximumUserId = Math.max(clientUserId, targetUserId);

        friendRepository.findByUser1_IdAndUser2_Id(minimumUserId, maximumUserId)
                .ifPresent(friendRepository::delete);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#userId)")
    public Page<FollowingResponseDto> getFollowingList(Long userId, Pageable pageable) {
        return getFollowingList(userId, userId, pageable);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public Page<FollowingResponseDto> getFollowingList(Long clientUserId, Long userId, Pageable pageable) {
        userService.throwIfNotExistsById(userId);
        Page<FollowingWithUserProjection> page = followingRepository.findByUser_Id(userId, pageable);

        List<Long> targetIds = page.getContent().stream()
                .map(FollowingWithUserProjection::getFollowingId)
                .toList();
        Map<Long, FriendshipStatus> statusMap = friendRelationHelper.resolveStatuses(clientUserId, targetIds);
        Map<Long, Long> mutualCountMap = friendRelationHelper.resolveMutualFriendCounts(clientUserId, targetIds);

        return page.map(following -> {
            FollowingResponseDto followingResponseDto = followingMapper.toFollowingResponseDto(following);
            if (followingResponseDto != null) {
                Long targetId = following.getFollowingId();
                FriendshipStatus status = statusMap.getOrDefault(targetId, FriendshipStatus.NONE);
                FriendRelationHelper.sanitizePii(followingResponseDto.getTargetUser(), clientUserId, status);
                followingResponseDto.setRelationshipStatus(status);
                followingResponseDto.setMutualFriendCount(mutualCountMap.getOrDefault(targetId, 0L));
            }
            return followingResponseDto;
        });
    }

    @Transactional(readOnly = true)
    public Long countFollowing(Long userId) {
        return followingRepository.countByUser_Id(userId);
    }

}
