package com.mezon.classmanagement.backend.domain.auth.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserProfileResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserProfileStatsDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserSearchItemResponseDto;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain.friend.service.FriendRelationHelper;
import com.mezon.classmanagement.backend.domain.interest.projection.InterestDetailProjection;
import com.mezon.classmanagement.backend.domain.interest.repository.InterestRepository;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.response.TopicResponse;
import com.mezon.classmanagement.backend.domain.interest.topic.repository.TopicRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class UserProfileFacadeService {

    UserService userService;
    UserRepository userRepository;
    UserMapper userMapper;

    FriendRelationHelper friendRelationHelper;
    FriendRepository friendRepository;
    FollowerRepository followerRepository;
    FollowingRepository followingRepository;

    DocumentRepository documentRepository;
    ClassUserRepository classUserRepository;
    InterestRepository interestRepository;
    TopicRepository topicRepository;

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public UserProfileResponseDto getUserProfile(Long clientUserId, Long targetUserId) {
        UserProfileProjection userProfileProjection = userService.findProfileByIdOrThrow(targetUserId);

        Map<Long, FriendshipStatus> statusMap = friendRelationHelper.resolveStatuses(clientUserId, List.of(targetUserId));
        FriendshipStatus friendshipStatus = statusMap.getOrDefault(targetUserId, FriendshipStatus.NONE);

        UserResponseDto userResponseDto = userMapper.toUserResponseDto(userProfileProjection);
        if (!clientUserId.equals(targetUserId) && friendshipStatus != FriendshipStatus.FRIEND) {
            userResponseDto.setPhone(null);
            userResponseDto.setEmail(null);
        }

        long friendCount = friendRepository.countByUser1_IdOrUser2_Id(targetUserId, targetUserId);
        long followerCount = followerRepository.countByUser_Id(targetUserId);
        long followingCount = followingRepository.countByUser_Id(targetUserId);
        long mutualCount = clientUserId.equals(targetUserId)
                ? 0L
                : friendRepository.countMutualFriends(clientUserId, targetUserId);

        List<DocumentDetailProjection> visibleDocs = documentRepository.findVisibleDocumentsByCreator(targetUserId, clientUserId);
        long downloadCount = visibleDocs.stream().mapToLong(DocumentDetailProjection::getDownloadCount).sum();
        long classCount = classUserRepository.countVisible(targetUserId, clientUserId);

        List<TopicResponse> topics = clientUserId.equals(targetUserId) ? resolveUserTopics(targetUserId) : null;

        UserProfileStatsDto userProfileStatsDto = UserProfileStatsDto.builder()
                .friendCount(friendCount)
                .followerCount(followerCount)
                .followingCount(followingCount)
                .mutualFriendCount(mutualCount)
                .documentCount((long) visibleDocs.size())
                .downloadCount(downloadCount)
                .classCount(classCount)
                .build();

        return UserProfileResponseDto.builder()
                .user(userResponseDto)
                .relationshipStatus(friendshipStatus)
                .stats(userProfileStatsDto)
                .topics(topics)
                .build();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public List<DocumentDetailProjection> getUserVisibleDocuments(Long clientUserId, Long targetUserId) {
        userService.throwIfNotExistsById(targetUserId);
        return documentRepository.findVisibleDocumentsByCreator(targetUserId, clientUserId);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public Page<UserSearchItemResponseDto> searchUsers(Long clientUserId, String query, Pageable pageable) {
        String trimmed = query == null ? "" : query.trim();
        if (trimmed.isEmpty()) {
            return Page.empty(pageable);
        }

        Page<UserProfileProjection> usersPage = userRepository.searchActiveUsers(trimmed, pageable);
        List<Long> userIds = usersPage.getContent().stream()
                .map(UserProfileProjection::getId)
                .toList();

        Map<Long, FriendshipStatus> statusMap = friendRelationHelper.resolveStatuses(clientUserId, userIds);
        Map<Long, Long> mutualCountMap = friendRelationHelper.resolveMutualFriendCounts(clientUserId, userIds);

        return usersPage.map(user -> {
            FriendshipStatus friendshipStatus = statusMap.getOrDefault(user.getId(), FriendshipStatus.NONE);
            UserResponseDto userResponseDto = userMapper.toUserResponseDto(user);
            if (!clientUserId.equals(user.getId()) && friendshipStatus != FriendshipStatus.FRIEND) {
                userResponseDto.setPhone(null);
                userResponseDto.setEmail(null);
            }

            return UserSearchItemResponseDto.builder()
                    .user(userResponseDto)
                    .relationshipStatus(friendshipStatus)
                    .mutualFriendCount(mutualCountMap.getOrDefault(user.getId(), 0L))
                    .build();
        });
    }

    private List<TopicResponse> resolveUserTopics(Long userId) {
        Optional<InterestDetailProjection> interestOpt = interestRepository.findProjectedByUserId(userId);
        if (interestOpt.isEmpty() || interestOpt.get().getTopicIds() == null || interestOpt.get().getTopicIds().isEmpty()) {
            return List.of();
        }
        List<Long> topicIds = interestOpt.get().getTopicIds();
        return topicRepository.findProjectedByIdIn(topicIds).stream()
                .map(topic -> TopicResponse.builder()
                        .id(topic.getId())
                        .name(topic.getName())
                        .slug(topic.getSlug())
                        .build())
                .toList();
    }

}
