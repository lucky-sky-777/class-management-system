package com.mezon.classmanagement.backend.clazz;

import com.mezon.classmanagement.backend.domain.auth.projection.UserSuggestionContextProjection;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassSuggestionCandidateProjection;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.dto.ClassSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.projection.ClassSuggestionSignalProjection;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.repository.ClassSuggestionRepository;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.service.ClassSuggestionService;
import com.mezon.classmanagement.backend.domain_document.component.user_vector.UserVectorService;
import com.mezon.classmanagement.backend.domain_document.component.vector.entity.impl.Vector1536;
import com.mezon.classmanagement.backend.domain_document.main.recommendation.calculator.PreferenceCalculator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class ClassSuggestionServiceTest {

    @Mock
    ClassSuggestionRepository classSuggestionRepository;

    @Mock
    ClassRepository classRepository;

    @Mock
    UserService userService;

    @Mock
    UserVectorService userVectorService;

    @Mock
    PreferenceCalculator preferenceCalculator;

    @InjectMocks
    ClassSuggestionService classSuggestionService;

    UserSuggestionContextProjection clientUser;
    ClassSuggestionCandidateProjection classWithFriends;
    ClassSuggestionCandidateProjection publicColdClass;

    @BeforeEach
    void setUp() {
        clientUser = mock(UserSuggestionContextProjection.class);
        when(clientUser.getId()).thenReturn(1L);
        when(clientUser.getSchool()).thenReturn("QNU");
        when(clientUser.getMajor()).thenReturn("Software Engineering");
        when(clientUser.getEmbedding()).thenReturn(new Vector1536());

        classWithFriends = mockCandidate(
                100L, 10L, "Giảng viên A", "QNU", "Software Engineering",
                "KTPM46 - Đồ án chuyên ngành", "Lớp thảo luận đồ án", "KTPM46", Class.Privacy.PRIVATE
        );
        publicColdClass = mockCandidate(
                200L, 11L, "Giảng viên B", "Other", "Math",
                "Cộng đồng Toán rời rạc", "Tài liệu ôn thi", "MATH01", Class.Privacy.PUBLIC
        );
    }

    private ClassSuggestionCandidateProjection mockCandidate(
            Long id, Long ownerId, String ownerName, String ownerSchool, String ownerMajor,
            String name, String description, String code, Class.Privacy privacy
    ) {
        ClassSuggestionCandidateProjection p = mock(ClassSuggestionCandidateProjection.class);
        when(p.getId()).thenReturn(id);
        when(p.getOwnerUserId()).thenReturn(ownerId);
        when(p.getOwnerDisplayName()).thenReturn(ownerName);
        when(p.getOwnerSchool()).thenReturn(ownerSchool);
        when(p.getOwnerMajor()).thenReturn(ownerMajor);
        when(p.getName()).thenReturn(name);
        when(p.getDescription()).thenReturn(description);
        when(p.getCode()).thenReturn(code);
        when(p.getPrivacy()).thenReturn(privacy);
        return p;
    }

    @Test
    @DisplayName("Ranks class with friends and vector similarity higher and generates Vietnamese reasons")
    void testGetSuggestions_HybridRankingAndReasons() {
        ClassSuggestionSignalProjection sigFriends = mockSignal(100L, 45L, 12L, 3L, "Nguyễn Văn A", 1L, 0.80);
        ClassSuggestionSignalProjection sigPublic = mockSignal(200L, 5L, 1L, 0L, null, 0L, Double.NaN);

        when(userService.findSuggestionContextByIdOrThrow(1L)).thenReturn(clientUser);
        when(userVectorService.getLongTermDocumentInteractionList(1L)).thenReturn(List.of());
        when(classSuggestionRepository.findCandidateSignals(eq(1L), anyBoolean(), any(float[].class), anyInt()))
                .thenReturn(List.of(sigPublic, sigFriends));
        when(classRepository.findSuggestionCandidatesByIdIn(List.of(200L, 100L)))
                .thenReturn(List.of(publicColdClass, classWithFriends));

        List<ClassSuggestionResponseDto> results = classSuggestionService.getSuggestions(1L, 10);

        assertThat(results).hasSize(2);
        assertThat(results.get(0).getId()).isEqualTo(100L);
        assertThat(results.get(0).getFriendCount()).isEqualTo(3L);
        assertThat(results.get(0).getReasons()).contains(
                "Nguyễn Văn A và 2 bạn khác đang học",
                "1 người bạn theo dõi đang tham gia",
                "Phù hợp 80% với tài liệu bạn quan tâm",
                "Cùng ngành Software Engineering",
                "Kho tài liệu phong phú (12 tài liệu)"
        );

        assertThat(results.get(1).getId()).isEqualTo(200L);
        assertThat(results.get(1).getReasons()).contains("Lớp học cộng đồng nổi bật");
    }

    private ClassSuggestionSignalProjection mockSignal(
            Long classId,
            Long memberCount,
            Long documentCount,
            Long friendCount,
            String sampleFriendName,
            Long followingCount,
            Double vectorSim
    ) {
        ClassSuggestionSignalProjection projection = mock(ClassSuggestionSignalProjection.class);
        when(projection.getClassId()).thenReturn(classId);
        when(projection.getMemberCount()).thenReturn(memberCount);
        when(projection.getDocumentCount()).thenReturn(documentCount);
        when(projection.getFriendCount()).thenReturn(friendCount);
        when(projection.getSampleFriendName()).thenReturn(sampleFriendName);
        when(projection.getFollowingCount()).thenReturn(followingCount);
        when(projection.getVectorSimilarity()).thenReturn(vectorSim);
        return projection;
    }

}
