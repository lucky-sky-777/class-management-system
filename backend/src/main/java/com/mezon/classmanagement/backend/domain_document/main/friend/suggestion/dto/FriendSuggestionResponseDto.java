package com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain_document.main.friend.friend.dto.FriendshipStatus;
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
        "score",
        "match_percent",
        "mutual_friend_count",
        "shared_class_count",
        "primary_reason",
        "reasons"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class FriendSuggestionResponseDto {

    @JsonProperty(value = "user")
    UserResponseDto user;

    @JsonProperty(value = "relationship_status")
    FriendshipStatus relationshipStatus;

    @JsonProperty(value = "score")
    Double score;

    @JsonProperty(value = "match_percent")
    Integer matchPercent;

    @JsonProperty(value = "mutual_friend_count")
    Long mutualFriendCount;

    @JsonProperty(value = "shared_class_count")
    Long sharedClassCount;

    @JsonProperty(value = "primary_reason")
    String primaryReason;

    @JsonProperty(value = "reasons")
    List<String> reasons;

}
