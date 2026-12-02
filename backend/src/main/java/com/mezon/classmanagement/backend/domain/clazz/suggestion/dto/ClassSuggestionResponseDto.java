package com.mezon.classmanagement.backend.domain.clazz.suggestion.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.time.Instant;
import java.util.List;

@JsonPropertyOrder(value = {
        "id",
        "owner_user_id",
        "owner_display_name",
        "owner_avatar_url",
        "name",
        "description",
        "code",
        "avatar_url",
        "privacy",
        "member_count",
        "document_count",
        "friend_count",
        "score",
        "match_percent",
        "primary_reason",
        "reasons",
        "created_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class ClassSuggestionResponseDto {

    @JsonProperty("id")
    Long id;

    @JsonProperty("owner_user_id")
    Long ownerUserId;

    @JsonProperty("owner_display_name")
    String ownerDisplayName;

    @JsonProperty("owner_avatar_url")
    String ownerAvatarUrl;

    @JsonProperty("name")
    String name;

    @JsonProperty("description")
    String description;

    @JsonProperty("code")
    String code;

    @JsonProperty("avatar_url")
    String avatarUrl;

    @JsonProperty("privacy")
    Class.Privacy privacy;

    @JsonProperty("member_count")
    Long memberCount;

    @JsonProperty("document_count")
    Long documentCount;

    @JsonProperty("friend_count")
    Long friendCount;

    @JsonProperty("score")
    Double score;

    @JsonProperty("match_percent")
    Integer matchPercent;

    @JsonProperty("primary_reason")
    String primaryReason;

    @JsonProperty("reasons")
    List<String> reasons;

    @JsonFormat(pattern = DateTimeConstant.PATTERN_FULL_DATETIME, timezone = DateTimeConstant.TIMEZONE)
    @JsonProperty("created_at")
    Instant createdAt;

}
