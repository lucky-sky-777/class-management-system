package com.mezon.classmanagement.backend.domain.auth.dto.user.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.mezon.classmanagement.backend.common.util.AvatarUrl;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import jakarta.validation.constraints.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class UpdateUserRequestDto {

    @Size(max = 100)
    @Pattern(regexp = "(?s).*\\S.*")
    @JsonProperty(value = "display_name")
    String displayName;

    @Size(max = 2048)
    @JsonProperty(value = "avatar_url")
    String avatarUrl;

    @Pattern(regexp = "[+0-9() .-]{0,25}")
    @JsonProperty(value = "phone")
    String phone;

    @Size(max = 200)
    @JsonProperty(value = "school")
    String school;

    @Size(max = 200)
    @JsonProperty(value = "major")
    String major;

    @JsonIgnore
    @AssertTrue
    public boolean isAvatarValid() {
        return AvatarUrl.valid(avatarUrl);
    }
}
