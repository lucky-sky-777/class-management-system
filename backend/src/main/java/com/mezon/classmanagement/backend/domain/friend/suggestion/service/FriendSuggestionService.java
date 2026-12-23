package com.mezon.classmanagement.backend.domain.friend.suggestion.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.util.SuggestionUtils;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.infrastructure.embedding.util.EmbeddingUtils;
import com.mezon.classmanagement.backend.infrastructure.user_vector.UserVectorService;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.suggestion.dto.FriendSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain.friend.suggestion.projection.CandidateSignalProjection;
import com.mezon.classmanagement.backend.domain.friend.suggestion.repository.FriendSuggestionRepository;
import com.mezon.classmanagement.backend.domain.interest.projection.InterestDetailProjection;
import com.mezon.classmanagement.backend.domain.interest.repository.InterestRepository;
import com.mezon.classmanagement.backend.domain.interest.topic.projection.TopicProjection;
import com.mezon.classmanagement.backend.domain.interest.topic.repository.TopicRepository;
import com.mezon.classmanagement.backend.domain.recommendation.calculator.PreferenceCalculator;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class FriendSuggestionService {

    private static final int DEFAULT_LIMIT = 20;
    private static final int MAX_LIMIT = 50;
    private static final int CANDIDATE_FACTOR = 4;
    private static final int MIN_CANDIDATES = 80;
    private static final double VECTOR_REASON_THRESHOLD = 0.60;
    private static final double FOLLOW_BACK_WEIGHT = 0.25;
    private static final double MUTUAL_WEIGHT = 0.25;
    private static final double ACADEMIC_GRAPH_WEIGHT = 0.25;
    private static final double VECTOR_WEIGHT = 0.12;
    private static final double TOPIC_WEIGHT = 0.08;
    private static final double EDUCATION_WEIGHT = 0.05;

    FriendSuggestionRepository friendSuggestionRepository;
    UserRepository userRepository;
    UserService userService;
    UserMapper userMapper;
    UserVectorService userVectorService;
    PreferenceCalculator preferenceCalculator;
    InterestRepository interestRepository;
    TopicRepository topicRepository;

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and (#classId == null or @ClassSecurity.everyoneInClass(#classId))")
    public List<FriendSuggestionResponseDto> getSuggestions(Long clientUserId, Long classId, Integer limit) {
        int size = (limit == null) ? DEFAULT_LIMIT : Math.clamp(limit, 1, MAX_LIMIT);
        User user = userService.findByIdOrThrow(clientUserId);

        ResolvedVector resolvedVector = resolveAndSyncUserVector(user);

        int candidateLimit = Math.max(size * CANDIDATE_FACTOR, MIN_CANDIDATES);
        List<CandidateSignalProjection> signals = friendSuggestionRepository.findCandidateSignals(
                clientUserId,
                classId,
                resolvedVector.valid(),
                resolvedVector.values(),
                candidateLimit
        );

        if (signals.isEmpty()) {
            return List.of();
        }

        List<Long> candidateIds = signals.stream()
                .map(CandidateSignalProjection::getUserId)
                .toList();

        Map<Long, UserProfileProjection> userMap = userRepository.findProfilesByIdIn(candidateIds).stream()
                .collect(Collectors.toMap(UserProfileProjection::getId, Function.identity()));

        List<Long> allInterestUserIds = new ArrayList<>(candidateIds.size() + 1);
        allInterestUserIds.add(clientUserId);
        allInterestUserIds.addAll(candidateIds);

        Map<Long, Set<Long>> userTopicMap = loadUserTopicsMap(allInterestUserIds);
        Set<Long> myTopicIds = userTopicMap.getOrDefault(clientUserId, Set.of());

        Set<Long> sharedCandidateTopicIds = new HashSet<>();
        for (Long cid : candidateIds) {
            Set<Long> cTopics = userTopicMap.getOrDefault(cid, Set.of());
            for (Long tid : cTopics) {
                if (myTopicIds.contains(tid)) {
                    sharedCandidateTopicIds.add(tid);
                }
            }
        }
        Map<Long, TopicProjection> topicMap = sharedCandidateTopicIds.isEmpty()
                ? Map.of()
                : topicRepository.findProjectedByIdIn(sharedCandidateTopicIds).stream()
                .collect(Collectors.toMap(TopicProjection::getId, Function.identity()));

        List<FriendSuggestionResponseDto> scored = new ArrayList<>(signals.size());
        for (CandidateSignalProjection candidateSignalProjection : signals) {
            UserProfileProjection userProfileProjection = userMap.get(candidateSignalProjection.getUserId());
            if (userProfileProjection == null) {
                continue;
            }
            scored.add(scoreCandidate(user, userProfileProjection, candidateSignalProjection, myTopicIds, userTopicMap, topicMap));
        }

        scored.sort(
                Comparator.comparing(FriendSuggestionResponseDto::getScore, Comparator.reverseOrder())
                        .thenComparing(FriendSuggestionResponseDto::getMutualFriendCount, Comparator.reverseOrder())
                        .thenComparing(FriendSuggestionResponseDto::getSharedClassCount, Comparator.reverseOrder())
                        .thenComparing(dto -> dto.getUser().getId())
        );

        return scored.stream().limit(size).toList();
    }

    private FriendSuggestionResponseDto scoreCandidate(
            User clientUser,
            UserProfileProjection userProfileProjection,
            CandidateSignalProjection candidateSignalProjection,
            Set<Long> myTopicIds,
            Map<Long, Set<Long>> userTopicMap,
            Map<Long, TopicProjection> topicMap
    ) {
        boolean isFollower = Boolean.TRUE.equals(candidateSignalProjection.getIsFollower());
        long mutualCount = candidateSignalProjection.getMutualFriendCount() != null ? candidateSignalProjection.getMutualFriendCount() : 0L;
        long sharedClassCount = candidateSignalProjection.getSharedClassCount() != null ? candidateSignalProjection.getSharedClassCount() : 0L;
        long sharedGroupCount = candidateSignalProjection.getSharedGroupCount() != null ? candidateSignalProjection.getSharedGroupCount() : 0L;

        double rawVectorSimilarity = candidateSignalProjection.getVectorSimilarity() != null ? candidateSignalProjection.getVectorSimilarity() : 0.0;
        double vectorScore = Double.isFinite(rawVectorSimilarity) ? Math.clamp(rawVectorSimilarity, 0.0, 1.0) : 0.0;

        Set<Long> candidateTopics = userTopicMap.getOrDefault(userProfileProjection.getId(), Set.of());
        List<Long> sharedTopicIds = myTopicIds.stream()
                .filter(candidateTopics::contains)
                .toList();
        double topicScore = calculateJaccard(myTopicIds, candidateTopics);

        boolean sameSchool = SuggestionUtils.equalsNormalized(clientUser.getSchool(), userProfileProjection.getSchool());
        boolean sameMajor = SuggestionUtils.equalsNormalized(clientUser.getMajor(), userProfileProjection.getMajor());
        double educationScore = SuggestionUtils.educationScore(sameSchool, sameMajor);

        double followBackScore = isFollower ? 1.0 : 0.0;
        double mutualScore = 1.0 - Math.exp(-0.5 * mutualCount);
        double academicGraphScore = 1.0 - Math.exp(-0.7 * sharedClassCount - 0.5 * sharedGroupCount);

        double totalScore = FOLLOW_BACK_WEIGHT * followBackScore
                + MUTUAL_WEIGHT * mutualScore
                + ACADEMIC_GRAPH_WEIGHT * academicGraphScore
                + VECTOR_WEIGHT * vectorScore
                + TOPIC_WEIGHT * topicScore
                + EDUCATION_WEIGHT * educationScore;

        double roundedScore = SuggestionUtils.roundScore(totalScore);
        int matchPercent = SuggestionUtils.matchPercent(totalScore);

        List<String> reasons = buildReasons(
                isFollower,
                mutualCount,
                sharedClassCount,
                candidateSignalProjection.getSampleClassName(),
                sharedGroupCount,
                sharedTopicIds,
                topicMap,
                sameMajor,
                sameSchool,
                userProfileProjection,
                vectorScore
        );

        UserResponseDto userResponseDto = sanitizePublicUser(userMapper.toUserResponseDto(userProfileProjection));

        return FriendSuggestionResponseDto.builder()
                .user(userResponseDto)
                .relationshipStatus(isFollower ? FriendshipStatus.FOLLOWER : FriendshipStatus.NONE)
                .score(roundedScore)
                .matchPercent(matchPercent)
                .mutualFriendCount(mutualCount)
                .sharedClassCount(sharedClassCount)
                .primaryReason(reasons.getFirst())
                .reasons(reasons)
                .build();
    }

    private List<String> buildReasons(
            boolean isFollower,
            long mutualCount,
            long sharedClassCount,
            String sampleClassName,
            long sharedGroupCount,
            List<Long> sharedTopicIds,
            Map<Long, TopicProjection> topicMap,
            boolean sameMajor,
            boolean sameSchool,
            UserProfileProjection userProfileProjection,
            double vectorScore
    ) {
        List<String> reasons = new ArrayList<>();
        if (isFollower) {
            reasons.add("Đang theo dõi bạn");
        }
        if (sharedGroupCount > 0) {
            reasons.add("Cùng tổ học tập");
        }
        if (sharedClassCount == 1 && sampleClassName != null && !sampleClassName.isBlank()) {
            reasons.add("Học chung lớp " + sampleClassName);
        } else if (sharedClassCount > 1) {
            reasons.add("Học chung " + sharedClassCount + " lớp");
        }
        if (mutualCount > 0) {
            reasons.add(mutualCount + " bạn chung");
        }
        if (!sharedTopicIds.isEmpty()) {
            TopicProjection topicProjection = topicMap.get(sharedTopicIds.getFirst());
            if (topicProjection != null && topicProjection.getName() != null) {
                reasons.add("Cùng quan tâm: " + topicProjection.getName());
            }
        }
        if (sameMajor && userProfileProjection.getMajor() != null) {
            reasons.add("Cùng ngành " + userProfileProjection.getMajor().trim());
        }
        if (sameSchool && userProfileProjection.getSchool() != null) {
            reasons.add("Cùng trường " + userProfileProjection.getSchool().trim());
        }
        if (vectorScore >= VECTOR_REASON_THRESHOLD) {
            reasons.add("Tương đồng tài liệu học tập (" + Math.round(vectorScore * 100) + "%)");
        }
        if (reasons.isEmpty()) {
            reasons.add("Thành viên cộng đồng EduAdmin");
        }

        return reasons;
    }

    private ResolvedVector resolveAndSyncUserVector(User user) {
        List<UserVectorService.LongTermDocumentInteraction> rawInteractions =
                userVectorService.getLongTermDocumentInteractionList(user.getId());

        List<UserVectorService.LongTermDocumentInteraction> validInteractions = rawInteractions.stream()
                .filter(item -> item.documentEmbedding() != null
                        && item.documentEmbedding().embedding() != null
                        && item.documentEmbedding().embedding().getDimension() == SuggestionUtils.VECTOR_DIMENSION
                        && SuggestionUtils.hasNonZeroNorm(item.documentEmbedding().embedding().getValues()))
                .toList();

        if (!validInteractions.isEmpty()) {
            Optional<UserVectorService.LongTermPreference> calculated =
                    preferenceCalculator.calculateUserPreferenceWithOverall(
                            validInteractions,
                            SuggestionUtils.TIME_DECAY_LAMBDA,
                            Instant.now()
                    );
            if (calculated.isPresent()) {
                float[] values = EmbeddingUtils.toFloatArray(calculated.get().preference());
                if (SuggestionUtils.hasNonZeroNorm(values)) {
                    if (user.getEmbedding() == null || !SuggestionUtils.hasNonZeroNorm(user.getEmbedding().getValues())) {
                        user.setEmbedding(new Vector1536(values));
                        userRepository.save(user);
                    }

                    return new ResolvedVector(true, values);
                }
            }
        }

        if (user.getEmbedding() != null
                && user.getEmbedding().getDimension() == SuggestionUtils.VECTOR_DIMENSION
                && SuggestionUtils.hasNonZeroNorm(user.getEmbedding().getValues())) {
            return new ResolvedVector(true, user.getEmbedding().getValues());
        }

        float[] dummyUnit = new float[SuggestionUtils.VECTOR_DIMENSION];
        dummyUnit[0] = 1.0f;
        return new ResolvedVector(false, dummyUnit);
    }

    private Map<Long, Set<Long>> loadUserTopicsMap(List<Long> userIds) {
        if (userIds.isEmpty()) {
            return Map.of();
        }
        List<InterestDetailProjection> interests = interestRepository.findByUser_IdIn(userIds);
        Map<Long, Set<Long>> map = new HashMap<>();
        for (InterestDetailProjection interestDetailProjection : interests) {
            if (interestDetailProjection.getUserId() != null && interestDetailProjection.getTopicIds() != null) {
                map.put(interestDetailProjection.getUserId(), new HashSet<>(interestDetailProjection.getTopicIds()));
            }
        }

        return map;
    }

    private double calculateJaccard(Set<Long> setA, Set<Long> setB) {
        if (setA.isEmpty() || setB.isEmpty()) {
            return 0.0;
        }
        long intersection = setA.stream().filter(setB::contains).count();
        if (intersection == 0) {
            return 0.0;
        }
        long union = setA.size() + setB.size() - intersection;
        return union > 0 ? (double) intersection / union : 0.0;
    }

    private UserResponseDto sanitizePublicUser(UserResponseDto userResponseDto) {
        if (userResponseDto != null) {
            userResponseDto.setPhone(null);
            userResponseDto.setEmail(null);
        }

        return userResponseDto;
    }

    private record ResolvedVector(boolean valid, float[] values) {
    }

}
