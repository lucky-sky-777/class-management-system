package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.domain.auth.dto.user.UserProfileResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserProfileStatsDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserSearchItemResponseDto;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain_document.main.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain_document.main.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain_document.main.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain_document.main.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain_document.main.friend.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain_document.main.friend.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain_document.main.friend.friend.service.FriendRelationHelper;
import com.mezon.classmanagement.backend.domain_document.main.interest.projection.InterestDetailProjection;
import com.mezon.classmanagement.backend.domain_document.main.interest.repository.InterestRepository;
import com.mezon.classmanagement.backend.domain_document.main.interest.topic.dto.response.TopicResponse;
import com.mezon.classmanagement.backend.domain_document.main.interest.topic.repository.TopicRepository;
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
    public UserProfileResponseDto getUserProfile(Long clientUserId, Long targetUserId) {
        UserProfileProjection targetUser = userService.findProfileByIdOrThrow(targetUserId);

        Map<Long, FriendshipStatus> statusMap = friendRelationHelper.resolveStatuses(clientUserId, List.of(targetUserId));
        FriendshipStatus status = statusMap.getOrDefault(targetUserId, FriendshipStatus.NONE);

        UserResponseDto userDto = userMapper.toUserResponseDto(targetUser);
        if (!clientUserId.equals(targetUserId) && status != FriendshipStatus.FRIEND) {
            userDto.setPhone(null);
            userDto.setEmail(null);
        }

        long friendCount = friendRepository.countByUser1_IdOrUser2_Id(targetUserId, targetUserId);
        long followerCount = followerRepository.countByUser_Id(targetUserId);
        long followingCount = followingRepository.countByUser_Id(targetUserId);
        long mutualCount = clientUserId.equals(targetUserId)
                ? 0L
                : friendRepository.countMutualFriends(clientUserId, targetUserId);

        List<DocumentDetailProjection> visibleDocs = documentRepository.findVisibleDocumentsByCreator(targetUserId, clientUserId);
        long downloadCount = documentRepository.countTotalDownloadsByCreator(targetUserId);
        long classCount = classUserRepository.countByUser_Id(targetUserId);

        List<TopicResponse> topics = resolveUserTopics(targetUserId);

        UserProfileStatsDto stats = UserProfileStatsDto.builder()
                .friendCount(friendCount)
                .followerCount(followerCount)
                .followingCount(followingCount)
                .mutualFriendCount(mutualCount)
                .documentCount((long) visibleDocs.size())
                .downloadCount(downloadCount)
                .classCount(classCount)
                .build();

        return UserProfileResponseDto.builder()
                .user(userDto)
                .relationshipStatus(status)
                .stats(stats)
                .topics(topics)
                .build();
    }

    @Transactional(readOnly = true)
    public List<DocumentDetailProjection> getUserVisibleDocuments(Long clientUserId, Long targetUserId) {
        userService.throwIfNotExistsById(targetUserId);
        return documentRepository.findVisibleDocumentsByCreator(targetUserId, clientUserId);
    }

    @Transactional(readOnly = true)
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
            FriendshipStatus status = statusMap.getOrDefault(user.getId(), FriendshipStatus.NONE);
            UserResponseDto dto = userMapper.toUserResponseDto(user);
            if (!clientUserId.equals(user.getId()) && status != FriendshipStatus.FRIEND) {
                dto.setPhone(null);
                dto.setEmail(null);
            }
            return UserSearchItemResponseDto.builder()
                    .user(dto)
                    .relationshipStatus(status)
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
