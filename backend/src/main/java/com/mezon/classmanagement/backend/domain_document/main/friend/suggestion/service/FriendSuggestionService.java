package com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.service;

import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain_document.component.embedding.util.EmbeddingUtils;
import com.mezon.classmanagement.backend.domain_document.component.user_vector.UserVectorService;
import com.mezon.classmanagement.backend.domain_document.component.vector.entity.impl.Vector1536;
import com.mezon.classmanagement.backend.domain_document.main.friend.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.dto.FriendSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.projection.CandidateSignalProjection;
import com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.repository.FriendSuggestionRepository;
import com.mezon.classmanagement.backend.domain_document.main.interest.projection.InterestDetailProjection;
import com.mezon.classmanagement.backend.domain_document.main.interest.repository.InterestRepository;
import com.mezon.classmanagement.backend.domain_document.main.interest.topic.projection.TopicProjection;
import com.mezon.classmanagement.backend.domain_document.main.interest.topic.repository.TopicRepository;
import com.mezon.classmanagement.backend.domain_document.main.recommendation.calculator.PreferenceCalculator;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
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

    private static final int VECTOR_DIM = 1536;
    private static final double TIME_DECAY_LAMBDA = 0.1;

    FriendSuggestionRepository friendSuggestionRepository;
    UserRepository userRepository;
    UserService userService;
    UserMapper userMapper;
    UserVectorService userVectorService;
    PreferenceCalculator preferenceCalculator;
    InterestRepository interestRepository;
    TopicRepository topicRepository;

    @Transactional
    public List<FriendSuggestionResponseDto> getSuggestions(Long clientUserId, Long classId, Integer limit) {
        int size = (limit == null) ? 20 : Math.clamp(limit, 1, 50);
        User clientUser = userService.findByIdOrThrow(clientUserId);

        ResolvedVector resolvedVector = resolveAndSyncUserVector(clientUser);

        int candidateLimit = Math.max(size * 4, 80);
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
        for (CandidateSignalProjection signal : signals) {
            UserProfileProjection candidate = userMap.get(signal.getUserId());
            if (candidate == null) {
                continue;
            }
            scored.add(scoreCandidate(clientUser, candidate, signal, myTopicIds, userTopicMap, topicMap));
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
            UserProfileProjection candidate,
            CandidateSignalProjection signal,
            Set<Long> myTopicIds,
            Map<Long, Set<Long>> userTopicMap,
            Map<Long, TopicProjection> topicMap
    ) {
        boolean isFollower = Boolean.TRUE.equals(signal.getIsFollower());
        long mutualCount = signal.getMutualFriendCount() != null ? signal.getMutualFriendCount() : 0L;
        long sharedClassCount = signal.getSharedClassCount() != null ? signal.getSharedClassCount() : 0L;
        long sharedGroupCount = signal.getSharedGroupCount() != null ? signal.getSharedGroupCount() : 0L;

        double rawVectorSim = signal.getVectorSimilarity() != null ? signal.getVectorSimilarity() : 0.0;
        double vectorScore = Double.isFinite(rawVectorSim) ? Math.clamp(rawVectorSim, 0.0, 1.0) : 0.0;

        Set<Long> candidateTopics = userTopicMap.getOrDefault(candidate.getId(), Set.of());
        List<Long> sharedTopicIds = myTopicIds.stream()
                .filter(candidateTopics::contains)
                .toList();
        double topicScore = calculateJaccard(myTopicIds, candidateTopics);

        boolean sameSchool = equalsNormalized(clientUser.getSchool(), candidate.getSchool());
        boolean sameMajor = equalsNormalized(clientUser.getMajor(), candidate.getMajor());
        double eduScore = (sameSchool ? 0.6 : 0.0) + (sameMajor ? 0.4 : 0.0);

        double followBackScore = isFollower ? 1.0 : 0.0;
        double mutualScore = 1.0 - Math.exp(-0.5 * mutualCount);
        double academicGraphScore = 1.0 - Math.exp(-0.7 * sharedClassCount - 0.5 * sharedGroupCount);

        double totalScore = 0.25 * followBackScore
                + 0.25 * mutualScore
                + 0.25 * academicGraphScore
                + 0.12 * vectorScore
                + 0.08 * topicScore
                + 0.05 * eduScore;

        double roundedScore = Math.round(totalScore * 10000.0) / 10000.0;
        int matchPercent = totalScore > 0
                ? (int) Math.clamp(Math.round(totalScore * 100.0), 15, 99)
                : 0;

        List<String> reasons = buildReasons(
                isFollower,
                mutualCount,
                sharedClassCount,
                signal.getSampleClassName(),
                sharedGroupCount,
                sharedTopicIds,
                topicMap,
                sameMajor,
                sameSchool,
                candidate,
                vectorScore
        );

        UserResponseDto userDto = sanitizePublicUser(userMapper.toUserResponseDto(candidate));

        return FriendSuggestionResponseDto.builder()
                .user(userDto)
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
            UserProfileProjection candidate,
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
            TopicProjection topic = topicMap.get(sharedTopicIds.getFirst());
            if (topic != null && topic.getName() != null) {
                reasons.add("Cùng quan tâm: " + topic.getName());
            }
        }
        if (sameMajor && candidate.getMajor() != null) {
            reasons.add("Cùng ngành " + candidate.getMajor().trim());
        }
        if (sameSchool && candidate.getSchool() != null) {
            reasons.add("Cùng trường " + candidate.getSchool().trim());
        }
        if (vectorScore >= 0.60) {
            reasons.add("Tương đồng tài liệu học tập (" + Math.round(vectorScore * 100) + "%)");
        }
        if (reasons.isEmpty()) {
            reasons.add("Thành viên cộng đồng EduAdmin");
        }
        return reasons;
    }

    private ResolvedVector resolveAndSyncUserVector(User clientUser) {
        List<UserVectorService.LongTermDocumentInteraction> rawInteractions =
                userVectorService.getLongTermDocumentInteractionList(clientUser.getId());

        List<UserVectorService.LongTermDocumentInteraction> validInteractions = rawInteractions.stream()
                .filter(item -> item.documentEmbedding() != null
                        && item.documentEmbedding().embedding() != null
                        && item.documentEmbedding().embedding().getDimension() == VECTOR_DIM
                        && hasNonZeroNorm(item.documentEmbedding().embedding().getValues()))
                .toList();

        if (!validInteractions.isEmpty()) {
            Optional<UserVectorService.LongTermPreference> calculated =
                    preferenceCalculator.calculateUserPreferenceWithOverall(
                            validInteractions,
                            TIME_DECAY_LAMBDA,
                            Instant.now()
                    );
            if (calculated.isPresent()) {
                float[] values = EmbeddingUtils.toFloatArray(calculated.get().preference());
                if (hasNonZeroNorm(values)) {
                    if (clientUser.getEmbedding() == null || !hasNonZeroNorm(clientUser.getEmbedding().getValues())) {
                        clientUser.setEmbedding(new Vector1536(values));
                        userRepository.save(clientUser);
                    }
                    return new ResolvedVector(true, values);
                }
            }
        }

        if (clientUser.getEmbedding() != null
                && clientUser.getEmbedding().getDimension() == VECTOR_DIM
                && hasNonZeroNorm(clientUser.getEmbedding().getValues())) {
            return new ResolvedVector(true, clientUser.getEmbedding().getValues());
        }

        float[] dummyUnit = new float[VECTOR_DIM];
        dummyUnit[0] = 1.0f;
        return new ResolvedVector(false, dummyUnit);
    }

    private Map<Long, Set<Long>> loadUserTopicsMap(List<Long> userIds) {
        if (userIds.isEmpty()) {
            return Map.of();
        }
        List<InterestDetailProjection> interests = interestRepository.findByUser_IdIn(userIds);
        Map<Long, Set<Long>> map = new HashMap<>();
        for (InterestDetailProjection interest : interests) {
            if (interest.getUserId() != null && interest.getTopicIds() != null) {
                map.put(interest.getUserId(), new HashSet<>(interest.getTopicIds()));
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

    private boolean equalsNormalized(String a, String b) {
        if (a == null || b == null) {
            return false;
        }
        String normA = a.trim();
        String normB = b.trim();
        return !normA.isEmpty() && normA.equalsIgnoreCase(normB);
    }

    private boolean hasNonZeroNorm(float[] values) {
        if (values == null || values.length == 0) {
            return false;
        }
        double sumSq = 0.0;
        for (float v : values) {
            if (!Float.isFinite(v)) {
                return false;
            }
            sumSq += (double) v * v;
        }
        return sumSq > 1e-12;
    }

    private UserResponseDto sanitizePublicUser(UserResponseDto dto) {
        if (dto != null) {
            dto.setPhone(null);
            dto.setEmail(null);
        }
        return dto;
    }

    private record ResolvedVector(boolean valid, float[] values) {
    }

}
