package com.mezon.classmanagement.backend.domain.clazz.suggestion.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.util.SuggestionUtils;
import com.mezon.classmanagement.backend.domain.auth.projection.UserSuggestionContextProjection;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassSuggestionCandidateProjection;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.dto.ClassSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.projection.ClassSuggestionSignalProjection;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.repository.ClassSuggestionRepository;
import com.mezon.classmanagement.backend.infrastructure.embedding.util.EmbeddingUtils;
import com.mezon.classmanagement.backend.infrastructure.user_vector.UserVectorService;
import com.mezon.classmanagement.backend.domain.recommendation.calculator.PreferenceCalculator;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class ClassSuggestionService {

    private static final int DEFAULT_LIMIT = 10;
    private static final int MAX_LIMIT = 30;
    private static final int CANDIDATE_FACTOR = 4;
    private static final int MIN_CANDIDATES = 40;
    private static final double VECTOR_REASON_THRESHOLD = 0.55;
    private static final double FRIEND_WEIGHT = 0.35;
    private static final double FOLLOWING_WEIGHT = 0.15;
    private static final double VECTOR_WEIGHT = 0.25;
    private static final double ACTIVITY_WEIGHT = 0.15;
    private static final double EDUCATION_WEIGHT = 0.10;
    private static final int MIN_DOCUMENTS_FOR_REASON = 5;

    ClassSuggestionRepository classSuggestionRepository;
    ClassRepository classRepository;
    UserService userService;
    UserVectorService userVectorService;
    PreferenceCalculator preferenceCalculator;

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public List<ClassSuggestionResponseDto> getSuggestions(Long clientUserId, Integer limit) {
        int size = (limit == null) ? DEFAULT_LIMIT : Math.clamp(limit, 1, MAX_LIMIT);
        UserSuggestionContextProjection userSuggestionContextProjection = userService.findSuggestionContextByIdOrThrow(clientUserId);

        ResolvedVector resolvedVector = resolveUserVector(userSuggestionContextProjection);
        int candidateLimit = Math.max(size * CANDIDATE_FACTOR, MIN_CANDIDATES);

        List<ClassSuggestionSignalProjection> signals = classSuggestionRepository.findCandidateSignals(
                clientUserId,
                resolvedVector.valid(),
                resolvedVector.values(),
                candidateLimit
        );

        if (signals.isEmpty()) {
            return List.of();
        }

        List<Long> classIds = signals.stream()
                .map(ClassSuggestionSignalProjection::getClassId)
                .toList();

        Map<Long, ClassSuggestionCandidateProjection> classMap = classRepository.findSuggestionCandidatesByIdIn(classIds).stream()
                .collect(Collectors.toMap(ClassSuggestionCandidateProjection::getId, Function.identity()));

        List<ClassSuggestionResponseDto> scored = new ArrayList<>(signals.size());
        for (ClassSuggestionSignalProjection classSuggestionSignalProjection : signals) {
            ClassSuggestionCandidateProjection classSuggestionCandidateProjection = classMap.get(classSuggestionSignalProjection.getClassId());
            if (classSuggestionCandidateProjection == null) {
                continue;
            }
            scored.add(scoreClass(userSuggestionContextProjection, classSuggestionCandidateProjection, classSuggestionSignalProjection));
        }

        scored.sort(
                Comparator.comparing(ClassSuggestionResponseDto::getScore, Comparator.reverseOrder())
                        .thenComparing(ClassSuggestionResponseDto::getFriendCount, Comparator.reverseOrder())
                        .thenComparing(ClassSuggestionResponseDto::getMemberCount, Comparator.reverseOrder())
                        .thenComparing(ClassSuggestionResponseDto::getId)
        );

        return scored.stream().limit(size).toList();
    }

    private ClassSuggestionResponseDto scoreClass(
            UserSuggestionContextProjection userSuggestionContextProjection,
            ClassSuggestionCandidateProjection classSuggestionCandidateProjection,
            ClassSuggestionSignalProjection classSuggestionSignalProjection
    ) {
        long memberCount = classSuggestionSignalProjection.getMemberCount() != null ? classSuggestionSignalProjection.getMemberCount() : 0L;
        long documentCount = classSuggestionSignalProjection.getDocumentCount() != null ? classSuggestionSignalProjection.getDocumentCount() : 0L;
        long friendCount = classSuggestionSignalProjection.getFriendCount() != null ? classSuggestionSignalProjection.getFriendCount() : 0L;
        long followingCount = classSuggestionSignalProjection.getFollowingCount() != null ? classSuggestionSignalProjection.getFollowingCount() : 0L;

        double rawVectorSimilarity = classSuggestionSignalProjection.getVectorSimilarity() != null ? classSuggestionSignalProjection.getVectorSimilarity() : 0.0;
        double vectorScore = Double.isFinite(rawVectorSimilarity) ? Math.clamp(rawVectorSimilarity, 0.0, 1.0) : 0.0;

        double friendScore = 1.0 - Math.exp(-0.6 * friendCount);
        double followingScore = 1.0 - Math.exp(-0.5 * followingCount);
        double activityScore = 0.5 * (1.0 - Math.exp(-0.05 * memberCount))
                + 0.5 * (1.0 - Math.exp(-0.1 * documentCount));

        boolean sameSchool = SuggestionUtils.equalsNormalized(userSuggestionContextProjection.getSchool(), classSuggestionCandidateProjection.getOwnerSchool());
        boolean sameMajor = SuggestionUtils.equalsNormalized(userSuggestionContextProjection.getMajor(), classSuggestionCandidateProjection.getOwnerMajor());
        double educationScore = SuggestionUtils.educationScore(sameSchool, sameMajor);

        double totalScore = FRIEND_WEIGHT * friendScore
                + FOLLOWING_WEIGHT * followingScore
                + VECTOR_WEIGHT * vectorScore
                + ACTIVITY_WEIGHT * activityScore
                + EDUCATION_WEIGHT * educationScore;

        double roundedScore = SuggestionUtils.roundScore(totalScore);
        int matchPercent = SuggestionUtils.matchPercent(totalScore);

        List<String> reasons = buildReasons(
                friendCount,
                classSuggestionSignalProjection.getSampleFriendName(),
                followingCount,
                vectorScore,
                sameMajor,
                sameSchool,
                classSuggestionCandidateProjection.getOwnerMajor(),
                classSuggestionCandidateProjection.getOwnerSchool(),
                documentCount
        );

        return ClassSuggestionResponseDto.builder()
                .id(classSuggestionCandidateProjection.getId())
                .ownerUserId(classSuggestionCandidateProjection.getOwnerUserId())
                .ownerDisplayName(classSuggestionCandidateProjection.getOwnerDisplayName())
                .ownerAvatarUrl(classSuggestionCandidateProjection.getOwnerAvatarUrl())
                .name(classSuggestionCandidateProjection.getName())
                .description(classSuggestionCandidateProjection.getDescription())
                .code(classSuggestionCandidateProjection.getCode())
                .avatarUrl(classSuggestionCandidateProjection.getAvatarUrl())
                .privacy(classSuggestionCandidateProjection.getPrivacy())
                .memberCount(memberCount)
                .documentCount(documentCount)
                .friendCount(friendCount)
                .score(roundedScore)
                .matchPercent(matchPercent)
                .primaryReason(reasons.getFirst())
                .reasons(reasons)
                .createdAt(classSuggestionCandidateProjection.getCreatedAt())
                .build();
    }

    private List<String> buildReasons(
            long friendCount,
            String sampleFriendName,
            long followingCount,
            double vectorScore,
            boolean sameMajor,
            boolean sameSchool,
            String ownerMajor,
            String ownerSchool,
            long documentCount
    ) {
        List<String> reasons = new ArrayList<>();
        if (friendCount == 1 && sampleFriendName != null && !sampleFriendName.isBlank()) {
            reasons.add(sampleFriendName + " đang học lớp này");
        } else if (friendCount > 1 && sampleFriendName != null && !sampleFriendName.isBlank()) {
            reasons.add(sampleFriendName + " và " + (friendCount - 1) + " bạn khác đang học");
        } else if (friendCount > 0) {
            reasons.add(friendCount + " bạn bè đang học");
        }

        if (followingCount > 0) {
            reasons.add(followingCount + " người bạn theo dõi đang tham gia");
        }

        if (vectorScore >= VECTOR_REASON_THRESHOLD) {
            reasons.add("Phù hợp " + Math.round(vectorScore * 100) + "% với tài liệu bạn quan tâm");
        }

        if (sameMajor && ownerMajor != null) {
            reasons.add("Cùng ngành " + ownerMajor.trim());
        }
        if (sameSchool && ownerSchool != null) {
            reasons.add("Cùng trường " + ownerSchool.trim());
        }

        if (documentCount >= MIN_DOCUMENTS_FOR_REASON) {
            reasons.add("Kho tài liệu phong phú (" + documentCount + " tài liệu)");
        }

        if (reasons.isEmpty()) {
            reasons.add("Lớp học cộng đồng nổi bật");
        }

        return reasons;
    }

    private ResolvedVector resolveUserVector(UserSuggestionContextProjection userSuggestionContextProjection) {
        List<UserVectorService.LongTermDocumentInteraction> rawInteractions =
                userVectorService.getLongTermDocumentInteractionList(userSuggestionContextProjection.getId());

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
                    return new ResolvedVector(true, values);
                }
            }
        }

        if (userSuggestionContextProjection.getEmbedding() != null
                && userSuggestionContextProjection.getEmbedding().getDimension() == SuggestionUtils.VECTOR_DIMENSION
                && SuggestionUtils.hasNonZeroNorm(userSuggestionContextProjection.getEmbedding().getValues())) {
            return new ResolvedVector(true, userSuggestionContextProjection.getEmbedding().getValues());
        }

        float[] dummyUnit = new float[SuggestionUtils.VECTOR_DIMENSION];
        dummyUnit[0] = 1.0f;
        return new ResolvedVector(false, dummyUnit);
    }

    private record ResolvedVector(boolean valid, float[] values) {
    }

}
