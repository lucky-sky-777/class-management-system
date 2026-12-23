package com.mezon.classmanagement.backend.domain.friend.service;

import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.projection.MutualFriendCountProjection;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class FriendRelationHelper {

    FollowingRepository followingRepository;
    FriendRepository friendRepository;

    @Transactional(readOnly = true)
    public Map<Long, FriendshipStatus> resolveStatuses(Long clientUserId, Collection<Long> targetUserIds) {
        if (targetUserIds == null || targetUserIds.isEmpty()) {
            return Map.of();
        }

        Set<Long> distinctIds = targetUserIds.stream()
                .filter(Objects::nonNull)
                .filter(id -> !id.equals(clientUserId))
                .collect(Collectors.toSet());

        Set<Long> outgoingIds = distinctIds.isEmpty()
                ? Set.of()
                : followingRepository.findFollowingIdsIn(clientUserId, distinctIds);
        Set<Long> incomingIds = distinctIds.isEmpty()
                ? Set.of()
                : followingRepository.findFollowerIdsIn(clientUserId, distinctIds);

        Map<Long, FriendshipStatus> result = new HashMap<>();
        for (Long targetId : targetUserIds) {
            if (targetId == null) {
                continue;
            }
            if (targetId.equals(clientUserId)) {
                result.put(targetId, FriendshipStatus.SELF);
                continue;
            }
            boolean out = outgoingIds.contains(targetId);
            boolean in = incomingIds.contains(targetId);
            if (out && in) {
                result.put(targetId, FriendshipStatus.FRIEND);
            } else if (out) {
                result.put(targetId, FriendshipStatus.FOLLOWING);
            } else if (in) {
                result.put(targetId, FriendshipStatus.FOLLOWER);
            } else {
                result.put(targetId, FriendshipStatus.NONE);
            }
        }

        return result;
    }

    @Transactional(readOnly = true)
    public Map<Long, Long> resolveMutualFriendCounts(Long clientUserId, Collection<Long> targetUserIds) {
        if (targetUserIds == null || targetUserIds.isEmpty()) {
            return Map.of();
        }

        Set<Long> distinctIds = targetUserIds.stream()
                .filter(Objects::nonNull)
                .filter(id -> !id.equals(clientUserId))
                .collect(Collectors.toSet());

        if (distinctIds.isEmpty()) {
            return Map.of();
        }

        Map<Long, Long> counts = new HashMap<>();
        List<MutualFriendCountProjection> rows = friendRepository.countMutualFriendsInBatch(clientUserId, distinctIds);
        if (rows != null) {
            for (MutualFriendCountProjection mutualFriendCountProjection : rows) {
                if (mutualFriendCountProjection != null && mutualFriendCountProjection.getCandidateId() != null && mutualFriendCountProjection.getMutualCount() != null) {
                    counts.put(mutualFriendCountProjection.getCandidateId(), mutualFriendCountProjection.getMutualCount());
                }
            }
        }

        return counts;
    }

    public static void sanitizePii(UserResponseDto userDto, Long clientUserId, FriendshipStatus relationshipStatus) {
        if (userDto == null) {
            return;
        }
        boolean canViewPii = clientUserId != null
                && userDto.getId() != null
                && (clientUserId.equals(userDto.getId()) || relationshipStatus == FriendshipStatus.FRIEND);
        if (!canViewPii) {
            userDto.setPhone(null);
            userDto.setEmail(null);
        }
    }

}
