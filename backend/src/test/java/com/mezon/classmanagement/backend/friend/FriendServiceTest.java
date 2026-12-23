package com.mezon.classmanagement.backend.friend;

import java.util.Map;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendSummaryResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatusResponseDto;
import com.mezon.classmanagement.backend.domain.friend.dto.MutualFriendResponseDto;
import com.mezon.classmanagement.backend.domain.friend.entity.Friend;
import com.mezon.classmanagement.backend.domain.friend.mapper.FriendMapper;
import com.mezon.classmanagement.backend.domain.friend.projection.FriendWithUserProjection;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain.friend.service.FriendRelationHelper;
import com.mezon.classmanagement.backend.domain.friend.service.FriendService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class FriendServiceTest {

    @Mock
    FriendRepository friendRepository;

    @Mock
    FollowerRepository followerRepository;

    @Mock
    FollowingRepository followingRepository;

    @Mock
    UserService userService;

    @Mock
    FriendRelationHelper friendRelationHelper;

    @Mock
    FriendMapper friendMapper;

    @InjectMocks
    FriendService friendService;

    User user1;
    User user2;

    @BeforeEach
    void setUp() {
        user1 = User.builder()
                .id(1L)
                .username("user1")
                .displayName("User One")
                .build();

        user2 = User.builder()
                .id(2L)
                .username("user2")
                .displayName("User Two")
                .build();
    }

    @Test
    @DisplayName("Get friendship status returns correct enum for all 5 states")
    void testGetFriendshipStatus_AllStates() {
        // 1. Self
        FriendshipStatusResponseDto selfStatus = friendService.getFriendshipStatus(1L, 1L);
        assertThat(selfStatus.getStatus()).isEqualTo(FriendshipStatus.SELF);

        for (FriendshipStatus expected : List.of(FriendshipStatus.FRIEND, FriendshipStatus.FOLLOWING,
                FriendshipStatus.FOLLOWER, FriendshipStatus.NONE)) {
            when(friendRelationHelper.resolveStatuses(1L, List.of(2L))).thenReturn(Map.of(2L, expected));
            assertThat(friendService.getFriendshipStatus(1L, 2L).getStatus()).isEqualTo(expected);
        }
    }

    @Test
    @DisplayName("Get summary returns correct counts for friend, follower, and following")
    void testGetSummary() {
        when(friendRepository.countByUser1_IdOrUser2_Id(1L, 1L)).thenReturn(10L);
        when(followerRepository.countByUser_Id(1L)).thenReturn(25L);
        when(followingRepository.countByUser_Id(1L)).thenReturn(18L);

        FriendSummaryResponseDto summary = friendService.getSummary(1L);

        assertThat(summary.getFriendCount()).isEqualTo(10L);
        assertThat(summary.getFollowerCount()).isEqualTo(25L);
        assertThat(summary.getFollowingCount()).isEqualTo(18L);
    }

    @Test
    @DisplayName("Get friend list with pagination and mapping")
    void testGetFriendList() {
        FriendWithUserProjection friend = mock(FriendWithUserProjection.class);
        when(friend.getFriendId()).thenReturn(2L);

        Pageable pageable = PageRequest.of(0, 10);
        Page<FriendWithUserProjection> page = new PageImpl<>(List.of(friend));

        when(friendRepository.findFriendsByUserId(1L, pageable)).thenReturn(page);
        when(friendMapper.toFriendResponseDto(friend)).thenReturn(
                FriendResponseDto.builder()
                        .id(100L)
                        .friend(UserResponseDto.builder().id(2L).username("user2").build())
                        .build()
        );

        Page<FriendResponseDto> result = friendService.getFriendList(1L, null, pageable);

        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getFriend().getId()).isEqualTo(2L);
    }

    @Test
    @DisplayName("Get another user's friend list masks phone and email for non-friends and preserves them for friends and self")
    void testGetFriendList_SanitizesPii() {
        FriendWithUserProjection stranger = mock(FriendWithUserProjection.class);
        FriendWithUserProjection friend = mock(FriendWithUserProjection.class);
        FriendWithUserProjection self = mock(FriendWithUserProjection.class);
        when(stranger.getFriendId()).thenReturn(3L);
        when(friend.getFriendId()).thenReturn(4L);
        when(self.getFriendId()).thenReturn(1L);

        Pageable pageable = PageRequest.of(0, 10);
        Page<FriendWithUserProjection> page = new PageImpl<>(List.of(stranger, friend, self));

        when(friendRepository.findFriendsByUserId(2L, pageable)).thenReturn(page);
        when(friendRelationHelper.resolveStatuses(1L, List.of(3L, 4L, 1L))).thenReturn(Map.of(
                3L, FriendshipStatus.NONE,
                4L, FriendshipStatus.FRIEND,
                1L, FriendshipStatus.SELF
        ));
        when(friendMapper.toFriendResponseDto(stranger)).thenReturn(
                FriendResponseDto.builder()
                        .id(101L)
                        .friend(UserResponseDto.builder().id(3L).username("u3").phone("0903").email("u3@example.com").build())
                        .build()
        );
        when(friendMapper.toFriendResponseDto(friend)).thenReturn(
                FriendResponseDto.builder()
                        .id(102L)
                        .friend(UserResponseDto.builder().id(4L).username("u4").phone("0904").email("u4@example.com").build())
                        .build()
        );
        when(friendMapper.toFriendResponseDto(self)).thenReturn(
                FriendResponseDto.builder()
                        .id(103L)
                        .friend(UserResponseDto.builder().id(1L).username("u1").phone("0901").email("u1@example.com").build())
                        .build()
        );

        Page<FriendResponseDto> result = friendService.getFriendList(1L, 2L, null, pageable);

        assertThat(result.getContent().get(0).getFriend().getPhone()).isNull();
        assertThat(result.getContent().get(0).getFriend().getEmail()).isNull();
        assertThat(result.getContent().get(1).getFriend().getPhone()).isEqualTo("0904");
        assertThat(result.getContent().get(1).getFriend().getEmail()).isEqualTo("u4@example.com");
        assertThat(result.getContent().get(2).getFriend().getPhone()).isEqualTo("0901");
        assertThat(result.getContent().get(2).getFriend().getEmail()).isEqualTo("u1@example.com");
    }

    @Test
    @DisplayName("Get mutual friends returns users in common")
    void testGetMutualFriends() {
        UserResponseDto user1Dto = UserResponseDto.builder().id(1L).username("user1").build();
        when(friendRepository.findMutualFriends(1L, 2L)).thenReturn(List.of(user1Dto));
        when(friendMapper.toUserResponseDto(user1Dto)).thenReturn(user1Dto);

        MutualFriendResponseDto result = friendService.getMutualFriends(1L, 2L);

        assertThat(result.getMutualCount()).isEqualTo(1L);
        assertThat(result.getMutualFriends()).hasSize(1);
    }

    @Test
    @DisplayName("Unfriend removes friendship and follow record")
    void testUnfriend_Success() {
        Friend friend = Friend.builder()
                .id(50L)
                .user1(user1)
                .user2(user2)
                .build();

        when(friendRepository.findByUser1_IdAndUser2_Id(1L, 2L)).thenReturn(Optional.of(friend));

        friendService.unfriend(1L, 2L);

        verify(friendRepository).delete(friend);
    }

    @Test
    @DisplayName("Unfriend when friendship not found throws exception")
    void testUnfriend_NotFound_ThrowsException() {
        when(friendRepository.findByUser1_IdAndUser2_Id(1L, 2L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> friendService.unfriend(1L, 2L))
                .isInstanceOf(GlobalException.class)
                .hasMessageContaining("Friendship not found");
    }

}
