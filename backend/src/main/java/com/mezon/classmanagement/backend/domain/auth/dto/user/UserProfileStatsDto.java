package com.mezon.classmanagement.backend.domain.auth.dto.user;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@JsonPropertyOrder(value = {
        "friend_count",
        "follower_count",
        "following_count",
        "mutual_friend_count",
        "document_count",
        "download_count",
        "class_count"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class UserProfileStatsDto {

    @JsonProperty("friend_count")
    Long friendCount;

    @JsonProperty("follower_count")
    Long followerCount;

    @JsonProperty("following_count")
    Long followingCount;

    @JsonProperty("mutual_friend_count")
    Long mutualFriendCount;

    @JsonProperty("document_count")
    Long documentCount;

    @JsonProperty("download_count")
    Long downloadCount;

    @JsonProperty("class_count")
    Long classCount;

}
