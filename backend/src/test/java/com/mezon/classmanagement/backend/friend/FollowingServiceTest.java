package com.mezon.classmanagement.backend.friend;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.friend.follower.entity.Follower;
import com.mezon.classmanagement.backend.domain.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain.friend.following.dto.FollowingResponseDto;
import com.mezon.classmanagement.backend.domain.friend.following.entity.Following;
import com.mezon.classmanagement.backend.domain.friend.following.mapper.FollowingMapper;
import com.mezon.classmanagement.backend.domain.friend.following.projection.FollowingWithUserProjection;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.following.service.FollowingService;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatusResponseDto;
import com.mezon.classmanagement.backend.domain.friend.entity.Friend;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain.friend.service.FriendRelationHelper;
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

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class FollowingServiceTest {

    @Mock
    FollowingRepository followingRepository;

    @Mock
    FollowerRepository followerRepository;

    @Mock
    FriendRepository friendRepository;

    @Mock
    UserService userService;

    @Mock
    FriendRelationHelper friendRelationHelper;

    @Mock
    FollowingMapper followingMapper;

    @InjectMocks
    FollowingService followingService;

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
    @DisplayName("Follow 1-way creates following and follower with status FOLLOWING")
    void testFollow_OneWay_Success() {
        when(userService.findByIdOrThrow(1L)).thenReturn(user1);
        when(userService.findByIdOrThrow(2L)).thenReturn(user2);
        when(followingRepository.existsByUser_IdAndFollowing_Id(1L, 2L)).thenReturn(false);
        when(followingRepository.existsByUser_IdAndFollowing_Id(2L, 1L)).thenReturn(false);

        FriendshipStatusResponseDto result = followingService.follow(1L, 2L);

        assertThat(result.getTargetUserId()).isEqualTo(2L);
        assertThat(result.getStatus()).isEqualTo(FriendshipStatus.FOLLOWING);
        verify(followingRepository).save(any(Following.class));
        verify(followerRepository).save(any(Follower.class));
    }

    @Test
    @DisplayName("Follow self throws exception")
    void testFollow_Self_ThrowsException() {
        assertThatThrownBy(() -> followingService.follow(1L, 1L))
                .isInstanceOf(GlobalException.class)
                .hasMessageContaining("Cannot follow yourself");
    }

    @Test
    @DisplayName("Follow already followed user throws exception")
    void testFollow_AlreadyFollowing_ThrowsException() {
        when(userService.findByIdOrThrow(1L)).thenReturn(user1);
        when(userService.findByIdOrThrow(2L)).thenReturn(user2);
        when(followingRepository.existsByUser_IdAndFollowing_Id(1L, 2L)).thenReturn(true);

        assertThatThrownBy(() -> followingService.follow(1L, 2L))
                .isInstanceOf(GlobalException.class)
                .hasMessageContaining("Already following this user");
    }

    @Test
    @DisplayName("Follow when target is already following client establishes mutual FRIEND")
    void testFollow_Mutual_CreatesFriend() {
        when(userService.findByIdOrThrow(1L)).thenReturn(user1);
        when(userService.findByIdOrThrow(2L)).thenReturn(user2);
        when(followingRepository.existsByUser_IdAndFollowing_Id(1L, 2L)).thenReturn(false);
        when(followingRepository.existsByUser_IdAndFollowing_Id(2L, 1L)).thenReturn(true);
        when(friendRepository.existsByUser1_IdAndUser2_Id(1L, 2L)).thenReturn(false);

        FriendshipStatusResponseDto result = followingService.follow(1L, 2L);

        assertThat(result.getTargetUserId()).isEqualTo(2L);
        assertThat(result.getStatus()).isEqualTo(FriendshipStatus.FRIEND);
        verify(friendRepository).save(any(Friend.class));
    }

    @Test
    @DisplayName("Unfollow removes following, follower, and breaks friendship")
    void testUnfollow_Success() {
        Following following = Following.builder()
                .id(10L)
                .user(user1)
                .following(user2)
                .build();

        Friend friend = Friend.builder()
                .id(20L)
                .user1(user1)
                .user2(user2)
                .build();

        when(followingRepository.findByUser_IdAndFollowing_Id(1L, 2L)).thenReturn(Optional.of(following));
        when(friendRepository.findByUser1_IdAndUser2_Id(1L, 2L)).thenReturn(Optional.of(friend));

        followingService.unfollow(1L, 2L);

        verify(followingRepository).delete(following);
        verify(followerRepository).deleteByUser_IdAndFollower_Id(2L, 1L);
        verify(friendRepository).delete(friend);
    }

    @Test
    @DisplayName("Get following list with pagination")
    void testGetFollowingList() {
        FollowingWithUserProjection following = mock(FollowingWithUserProjection.class);
        when(following.getFollowingId()).thenReturn(2L);

        Pageable pageable = PageRequest.of(0, 10);
        Page<FollowingWithUserProjection> page = new PageImpl<>(List.of(following));

        when(followingRepository.findByUser_Id(1L, pageable)).thenReturn(page);
        when(followingMapper.toFollowingResponseDto(following)).thenReturn(
                FollowingResponseDto.builder()
                        .id(10L)
                        .targetUser(UserResponseDto.builder().id(2L).username("user2").build())
                        .build()
        );

        Page<FollowingResponseDto> result = followingService.getFollowingList(1L, pageable);

        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getTargetUser().getId()).isEqualTo(2L);
    }

    @Test
    @DisplayName("Get following list masks phone and email for non-friends and preserves them for friends and self")
    void testGetFollowingList_SanitizesPii() {
        FollowingWithUserProjection followingOnly = mock(FollowingWithUserProjection.class);
        FollowingWithUserProjection friend = mock(FollowingWithUserProjection.class);
        FollowingWithUserProjection self = mock(FollowingWithUserProjection.class);
        when(followingOnly.getFollowingId()).thenReturn(3L);
        when(friend.getFollowingId()).thenReturn(4L);
        when(self.getFollowingId()).thenReturn(1L);

        Pageable pageable = PageRequest.of(0, 10);
        Page<FollowingWithUserProjection> page = new PageImpl<>(List.of(followingOnly, friend, self));

        when(followingRepository.findByUser_Id(2L, pageable)).thenReturn(page);
        when(friendRelationHelper.resolveStatuses(1L, List.of(3L, 4L, 1L))).thenReturn(Map.of(
                3L, FriendshipStatus.FOLLOWING,
                4L, FriendshipStatus.FRIEND,
                1L, FriendshipStatus.SELF
        ));
        when(followingMapper.toFollowingResponseDto(followingOnly)).thenReturn(
                FollowingResponseDto.builder()
                        .id(11L)
                        .targetUser(UserResponseDto.builder().id(3L).username("u3").phone("0903").email("u3@example.com").build())
                        .build()
        );
        when(followingMapper.toFollowingResponseDto(friend)).thenReturn(
                FollowingResponseDto.builder()
                        .id(12L)
                        .targetUser(UserResponseDto.builder().id(4L).username("u4").phone("0904").email("u4@example.com").build())
                        .build()
        );
        when(followingMapper.toFollowingResponseDto(self)).thenReturn(
                FollowingResponseDto.builder()
                        .id(13L)
                        .targetUser(UserResponseDto.builder().id(1L).username("u1").phone("0901").email("u1@example.com").build())
                        .build()
        );

        Page<FollowingResponseDto> result = followingService.getFollowingList(1L, 2L, pageable);

        assertThat(result.getContent().get(0).getTargetUser().getPhone()).isNull();
        assertThat(result.getContent().get(0).getTargetUser().getEmail()).isNull();
        assertThat(result.getContent().get(1).getTargetUser().getPhone()).isEqualTo("0904");
        assertThat(result.getContent().get(1).getTargetUser().getEmail()).isEqualTo("u4@example.com");
        assertThat(result.getContent().get(2).getTargetUser().getPhone()).isEqualTo("0901");
        assertThat(result.getContent().get(2).getTargetUser().getEmail()).isEqualTo("u1@example.com");
    }

    @Test
    @DisplayName("Count following returns count")
    void testCountFollowing() {
        when(followingRepository.countByUser_Id(1L)).thenReturn(15L);

        Long count = followingService.countFollowing(1L);

        assertThat(count).isEqualTo(15L);
    }

}
