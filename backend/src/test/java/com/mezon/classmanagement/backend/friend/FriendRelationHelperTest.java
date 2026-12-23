package com.mezon.classmanagement.backend.friend;

import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain.friend.service.FriendRelationHelper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class FriendRelationHelperTest {

    @Mock
    FollowingRepository followingRepository;

    @Mock
    FriendRepository friendRepository;

    @InjectMocks
    FriendRelationHelper friendRelationHelper;

    @Test
    @DisplayName("Resolve batch statuses maps SELF, FRIEND, FOLLOWING, FOLLOWER, and NONE correctly")
    void testResolveStatuses_AllStates() {
        when(followingRepository.findFollowingIdsIn(eq(1L), anyCollection())).thenReturn(Set.of(2L, 3L));
        when(followingRepository.findFollowerIdsIn(eq(1L), anyCollection())).thenReturn(Set.of(2L, 4L));

        Map<Long, FriendshipStatus> result = friendRelationHelper.resolveStatuses(1L, List.of(1L, 2L, 3L, 4L, 5L));

        assertThat(result.get(1L)).isEqualTo(FriendshipStatus.SELF);
        assertThat(result.get(2L)).isEqualTo(FriendshipStatus.FRIEND);
        assertThat(result.get(3L)).isEqualTo(FriendshipStatus.FOLLOWING);
        assertThat(result.get(4L)).isEqualTo(FriendshipStatus.FOLLOWER);
        assertThat(result.get(5L)).isEqualTo(FriendshipStatus.NONE);
    }

    @Test
    @DisplayName("sanitizePii hides phone and email unless viewer is self or friend")
    void testSanitizePii() {
        for (FriendshipStatus status : List.of(FriendshipStatus.NONE, FriendshipStatus.FOLLOWING, FriendshipStatus.FOLLOWER)) {
            UserResponseDto stranger = UserResponseDto.builder().id(2L).phone("0900000002").email("u2@example.com").build();
            FriendRelationHelper.sanitizePii(stranger, 1L, status);
            assertThat(stranger.getPhone()).isNull();
            assertThat(stranger.getEmail()).isNull();
        }

        UserResponseDto friend = UserResponseDto.builder().id(2L).phone("0900000002").email("u2@example.com").build();
        FriendRelationHelper.sanitizePii(friend, 1L, FriendshipStatus.FRIEND);
        assertThat(friend.getPhone()).isEqualTo("0900000002");
        assertThat(friend.getEmail()).isEqualTo("u2@example.com");

        UserResponseDto self = UserResponseDto.builder().id(1L).phone("0900000001").email("u1@example.com").build();
        FriendRelationHelper.sanitizePii(self, 1L, FriendshipStatus.SELF);
        assertThat(self.getPhone()).isEqualTo("0900000001");
        assertThat(self.getEmail()).isEqualTo("u1@example.com");

        UserResponseDto mismatchedSelf = UserResponseDto.builder().id(2L).phone("0900000002").email("u2@example.com").build();
        FriendRelationHelper.sanitizePii(mismatchedSelf, 1L, FriendshipStatus.SELF);
        assertThat(mismatchedSelf.getPhone()).isNull();
        assertThat(mismatchedSelf.getEmail()).isNull();

        UserResponseDto missingId = UserResponseDto.builder().phone("0900000003").email("u3@example.com").build();
        FriendRelationHelper.sanitizePii(missingId, 1L, FriendshipStatus.FRIEND);
        assertThat(missingId.getPhone()).isNull();
        assertThat(missingId.getEmail()).isNull();
    }

}
