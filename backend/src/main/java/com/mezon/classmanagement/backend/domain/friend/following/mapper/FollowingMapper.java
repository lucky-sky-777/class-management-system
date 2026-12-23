package com.mezon.classmanagement.backend.domain.friend.following.mapper;

import com.mezon.classmanagement.backend.config.MapStructConfig;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.friend.following.dto.FollowingResponseDto;
import com.mezon.classmanagement.backend.domain.friend.following.entity.Following;
import com.mezon.classmanagement.backend.domain.friend.following.projection.FollowingWithUserProjection;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(
        config = MapStructConfig.class,
        uses = {UserMapper.class}
)
public interface FollowingMapper {

    @Mapping(source = "following", target = "targetUser")
    FollowingResponseDto toFollowingResponseDto(Following following);

    default FollowingResponseDto toFollowingResponseDto(FollowingWithUserProjection projection) {
        if (projection == null) {
            return null;
        }
        UserResponseDto userResponseDto = UserResponseDto.builder()
                .id(projection.getFollowingId())
                .provider(projection.getFollowingProvider())
                .username(projection.getFollowingUsername())
                .displayName(projection.getFollowingDisplayName())
                .avatarUrl(projection.getFollowingAvatarUrl())
                .phone(projection.getFollowingPhone())
                .email(projection.getFollowingEmail())
                .school(projection.getFollowingSchool())
                .major(projection.getFollowingMajor())
                .joinedAt(projection.getFollowingJoinedAt())
                .build();
        return FollowingResponseDto.builder()
                .id(projection.getId())
                .targetUser(userResponseDto)
                .sentAt(projection.getSentAt())
                .build();
    }

}
