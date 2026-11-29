package com.mezon.classmanagement.backend.domain.auth.dto.user;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.domain_document.main.friend.friend.dto.FriendshipStatus;
import com.mezon.classmanagement.backend.domain_document.main.interest.topic.dto.response.TopicResponse;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.util.List;

@JsonPropertyOrder(value = {
        "user",
        "relationship_status",
        "stats",
        "topics"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class UserProfileResponseDto {

    @JsonProperty("user")
    UserResponseDto user;

    @JsonProperty("relationship_status")
    FriendshipStatus relationshipStatus;

    @JsonProperty("stats")
    UserProfileStatsDto stats;

    @JsonProperty("topics")
    List<TopicResponse> topics;

}
