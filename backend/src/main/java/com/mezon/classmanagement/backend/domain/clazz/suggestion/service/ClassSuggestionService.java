package com.mezon.classmanagement.backend.domain.clazz.suggestion.service;

import com.mezon.classmanagement.backend.domain.auth.projection.UserSuggestionContextProjection;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassSuggestionCandidateProjection;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.dto.ClassSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.projection.ClassSuggestionSignalProjection;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.repository.ClassSuggestionRepository;
import com.mezon.classmanagement.backend.domain_document.component.embedding.util.EmbeddingUtils;
import com.mezon.classmanagement.backend.domain_document.component.user_vector.UserVectorService;
import com.mezon.classmanagement.backend.domain_document.main.recommendation.calculator.PreferenceCalculator;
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

    private static final int VECTOR_DIM = 1536;
    private static final double TIME_DECAY_LAMBDA = 0.1;

    ClassSuggestionRepository classSuggestionRepository;
    ClassRepository classRepository;
    UserService userService;
    UserVectorService userVectorService;
    PreferenceCalculator preferenceCalculator;

    @Transactional(readOnly = true)
    public List<ClassSuggestionResponseDto> getSuggestions(Long clientUserId, Integer limit) {
        int size = (limit == null) ? 10 : Math.clamp(limit, 1, 30);
        UserSuggestionContextProjection clientUser = userService.findSuggestionContextByIdOrThrow(clientUserId);

        ResolvedVector resolvedVector = resolveUserVector(clientUser);
        int candidateLimit = Math.max(size * 4, 40);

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
        for (ClassSuggestionSignalProjection signal : signals) {
            ClassSuggestionCandidateProjection clazz = classMap.get(signal.getClassId());
            if (clazz == null) {
                continue;
            }
            scored.add(scoreClass(clientUser, clazz, signal));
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
            UserSuggestionContextProjection clientUser,
            ClassSuggestionCandidateProjection clazz,
            ClassSuggestionSignalProjection signal
    ) {
        long memberCount = signal.getMemberCount() != null ? signal.getMemberCount() : 0L;
        long documentCount = signal.getDocumentCount() != null ? signal.getDocumentCount() : 0L;
        long friendCount = signal.getFriendCount() != null ? signal.getFriendCount() : 0L;
        long followingCount = signal.getFollowingCount() != null ? signal.getFollowingCount() : 0L;

        double rawVectorSim = signal.getVectorSimilarity() != null ? signal.getVectorSimilarity() : 0.0;
        double vectorScore = Double.isFinite(rawVectorSim) ? Math.clamp(rawVectorSim, 0.0, 1.0) : 0.0;

        double friendScore = 1.0 - Math.exp(-0.6 * friendCount);
        double followingScore = 1.0 - Math.exp(-0.5 * followingCount);
        double activityScore = 0.5 * (1.0 - Math.exp(-0.05 * memberCount))
                + 0.5 * (1.0 - Math.exp(-0.1 * documentCount));

        boolean sameSchool = equalsNormalized(clientUser.getSchool(), clazz.getOwnerSchool());
        boolean sameMajor = equalsNormalized(clientUser.getMajor(), clazz.getOwnerMajor());
        double eduScore = (sameSchool ? 0.6 : 0.0) + (sameMajor ? 0.4 : 0.0);

        double totalScore = 0.35 * friendScore
                + 0.15 * followingScore
                + 0.25 * vectorScore
                + 0.15 * activityScore
                + 0.10 * eduScore;

        double roundedScore = Math.round(totalScore * 10000.0) / 10000.0;
        int matchPercent = totalScore > 0
                ? (int) Math.clamp(Math.round(totalScore * 100.0), 15, 99)
                : 0;

        List<String> reasons = buildReasons(
                friendCount,
                signal.getSampleFriendName(),
                followingCount,
                vectorScore,
                sameMajor,
                sameSchool,
                clazz.getOwnerMajor(),
                clazz.getOwnerSchool(),
                documentCount
        );

        return ClassSuggestionResponseDto.builder()
                .id(clazz.getId())
                .ownerUserId(clazz.getOwnerUserId())
                .ownerDisplayName(clazz.getOwnerDisplayName())
                .ownerAvatarUrl(clazz.getOwnerAvatarUrl())
                .name(clazz.getName())
                .description(clazz.getDescription())
                .code(clazz.getCode())
                .avatarUrl(clazz.getAvatarUrl())
                .privacy(clazz.getPrivacy())
                .memberCount(memberCount)
                .documentCount(documentCount)
                .friendCount(friendCount)
                .score(roundedScore)
                .matchPercent(matchPercent)
                .primaryReason(reasons.getFirst())
                .reasons(reasons)
                .createdAt(clazz.getCreatedAt())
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

        if (vectorScore >= 0.55) {
            reasons.add("Phù hợp " + Math.round(vectorScore * 100) + "% với tài liệu bạn quan tâm");
        }

        if (sameMajor && ownerMajor != null) {
            reasons.add("Cùng ngành " + ownerMajor.trim());
        }
        if (sameSchool && ownerSchool != null) {
            reasons.add("Cùng trường " + ownerSchool.trim());
        }

        if (documentCount >= 5) {
            reasons.add("Kho tài liệu phong phú (" + documentCount + " tài liệu)");
        }

        if (reasons.isEmpty()) {
            reasons.add("Lớp học cộng đồng nổi bật");
        }
        return reasons;
    }

    private ResolvedVector resolveUserVector(UserSuggestionContextProjection clientUser) {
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

    private record ResolvedVector(boolean valid, float[] values) {
    }

}
