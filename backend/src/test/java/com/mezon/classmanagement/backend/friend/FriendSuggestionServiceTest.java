package com.mezon.classmanagement.backend.friend;

import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain_document.component.user_vector.UserVectorService;
import com.mezon.classmanagement.backend.domain_document.component.vector.entity.impl.Vector1536;
import com.mezon.classmanagement.backend.domain_document.main.friend.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.dto.FriendSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.projection.CandidateSignalProjection;
import com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.repository.FriendSuggestionRepository;
import com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.service.FriendSuggestionService;
import com.mezon.classmanagement.backend.domain_document.main.interest.dto.response.InterestResponse;
import com.mezon.classmanagement.backend.domain_document.main.interest.repository.InterestRepository;
import com.mezon.classmanagement.backend.domain_document.main.interest.topic.dto.response.TopicResponse;
import com.mezon.classmanagement.backend.domain_document.main.interest.topic.repository.TopicRepository;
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
public class FriendSuggestionServiceTest {

    @Mock
    FriendSuggestionRepository friendSuggestionRepository;

    @Mock
    UserRepository userRepository;

    @Mock
    UserService userService;

    @Mock
    UserMapper userMapper;

    @Mock
    UserVectorService userVectorService;

    @Mock
    PreferenceCalculator preferenceCalculator;

    @Mock
    InterestRepository interestRepository;

    @Mock
    TopicRepository topicRepository;

    @InjectMocks
    FriendSuggestionService friendSuggestionService;

    User clientUser;
    User followerInSameClass;
    User strangerWithSharedTopic;

    @BeforeEach
    void setUp() {
        clientUser = User.builder()
                .id(1L)
                .username("me")
                .displayName("Current User")
                .school("QNU")
                .major("Software Engineering")
                .embedding(new Vector1536())
                .build();

        followerInSameClass = User.builder()
                .id(2L)
                .username("alice")
                .displayName("Alice")
                .school("QNU")
                .major("Software Engineering")
                .phone("0912345678")
                .email("alice@example.com")
                .build();

        strangerWithSharedTopic = User.builder()
                .id(3L)
                .username("bob")
                .displayName("Bob")
                .school("Other")
                .major("Math")
                .build();
    }

    @Test
    @DisplayName("Hybrid scorer ranks follower in same class above stranger and generates Vietnamese reasons")
    void testGetSuggestions_HybridRankingAndReasons() {
        CandidateSignalProjection sig2 = mockSignal(2L, 3L, 1L, "KTPM46", 1L, true, 0.82);
        CandidateSignalProjection sig3 = mockSignal(3L, 0L, 0L, null, 0L, false, Double.NaN);

        UserResponseDto aliceDto = UserResponseDto.builder()
                .id(2L)
                .username("alice")
                .displayName("Alice")
                .school("QNU")
                .major("Software Engineering")
                .phone("0912345678")
                .email("alice@example.com")
                .build();
        UserResponseDto bobDto = UserResponseDto.builder()
                .id(3L)
                .username("bob")
                .displayName("Bob")
                .school("Other")
                .major("Math")
                .build();

        when(userService.findByIdOrThrow(1L)).thenReturn(clientUser);
        when(userVectorService.getLongTermDocumentInteractionList(1L)).thenReturn(List.of());
        when(friendSuggestionRepository.findCandidateSignals(eq(1L), eq(null), anyBoolean(), any(float[].class), anyInt()))
                .thenReturn(List.of(sig3, sig2));
        when(userRepository.findProfilesByIdIn(List.of(3L, 2L)))
                .thenReturn(List.of(bobDto, aliceDto));

        when(interestRepository.findByUser_IdIn(List.of(1L, 3L, 2L))).thenReturn(List.of(
                InterestResponse.builder().userId(1L).topicIds(List.of(10L)).build(),
                InterestResponse.builder().userId(3L).topicIds(List.of(10L)).build()
        ));
        when(topicRepository.findProjectedByIdIn(any())).thenReturn(List.of(
                TopicResponse.builder().id(10L).name("Trí tuệ nhân tạo").slug("ai").build()
        ));
        when(userMapper.toUserResponseDto(aliceDto))
                .thenReturn(UserResponseDto.builder().id(2L).username("alice").phone("0912345678").email("alice@example.com").build());
        when(userMapper.toUserResponseDto(bobDto))
                .thenReturn(UserResponseDto.builder().id(3L).username("bob").build());

        List<FriendSuggestionResponseDto> results = friendSuggestionService.getSuggestions(1L, null, 10);

        assertThat(results).hasSize(2);
        assertThat(results.get(0).getUser().getId()).isEqualTo(2L);
        assertThat(results.get(0).getRelationshipStatus()).isEqualTo(FriendshipStatus.FOLLOWER);
        assertThat(results.get(0).getUser().getPhone()).isNull();
        assertThat(results.get(0).getUser().getEmail()).isNull();
        assertThat(results.get(0).getReasons()).contains(
                "Đang theo dõi bạn",
                "Cùng tổ học tập",
                "Học chung lớp KTPM46",
                "3 bạn chung"
        );

        assertThat(results.get(1).getUser().getId()).isEqualTo(3L);
        assertThat(results.get(1).getRelationshipStatus()).isEqualTo(FriendshipStatus.NONE);
        assertThat(results.get(1).getReasons()).contains("Cùng quan tâm: Trí tuệ nhân tạo");
    }

    private CandidateSignalProjection mockSignal(
            Long userId,
            Long mutualCount,
            Long sharedClassCount,
            String sampleClassName,
            Long sharedGroupCount,
            Boolean isFollower,
            Double vectorSim
    ) {
        CandidateSignalProjection projection = mock(CandidateSignalProjection.class);
        when(projection.getUserId()).thenReturn(userId);
        when(projection.getMutualFriendCount()).thenReturn(mutualCount);
        when(projection.getSharedClassCount()).thenReturn(sharedClassCount);
        when(projection.getSampleClassName()).thenReturn(sampleClassName);
        when(projection.getSharedGroupCount()).thenReturn(sharedGroupCount);
        when(projection.getIsFollower()).thenReturn(isFollower);
        when(projection.getVectorSimilarity()).thenReturn(vectorSim);
        return projection;
    }

}
