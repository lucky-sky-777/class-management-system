package com.mezon.classmanagement.backend.domain.friend.follower.mapper;

import com.mezon.classmanagement.backend.config.MapStructConfig;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.friend.follower.dto.FollowerResponseDto;
import com.mezon.classmanagement.backend.domain.friend.follower.entity.Follower;
import com.mezon.classmanagement.backend.domain.friend.follower.projection.FollowerWithUserProjection;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(
        config = MapStructConfig.class,
        uses = {UserMapper.class}
)
public interface FollowerMapper {

    @Mapping(source = "follower", target = "requester")
    FollowerResponseDto toFollowerResponseDto(Follower follower);

    default FollowerResponseDto toFollowerResponseDto(FollowerWithUserProjection projection) {
        if (projection == null) {
            return null;
        }
        UserResponseDto userResponseDto = UserResponseDto.builder()
                .id(projection.getFollowerId())
                .provider(projection.getFollowerProvider())
                .username(projection.getFollowerUsername())
                .displayName(projection.getFollowerDisplayName())
                .avatarUrl(projection.getFollowerAvatarUrl())
                .phone(projection.getFollowerPhone())
                .email(projection.getFollowerEmail())
                .school(projection.getFollowerSchool())
                .major(projection.getFollowerMajor())
                .joinedAt(projection.getFollowerJoinedAt())
                .build();
        return FollowerResponseDto.builder()
                .id(projection.getId())
                .requester(userResponseDto)
                .receivedAt(projection.getReceivedAt())
                .build();
    }

}
