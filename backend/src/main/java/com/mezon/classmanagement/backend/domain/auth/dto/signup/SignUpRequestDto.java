package com.mezon.classmanagement.backend.domain.auth.dto.signup;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.mezon.classmanagement.backend.common.util.AvatarUrl;
import java.nio.charset.StandardCharsets;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.common.constant.AuthConstant;
import jakarta.validation.constraints.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public final class SignUpRequestDto {

    @NotBlank
    @Pattern(regexp = "[A-Za-z0-9_.-]{3,64}")
    @JsonProperty(value = "username")
    String username;

    @NotBlank
    @Size(min = AuthConstant.MIN_PASSWORD_LENGTH, max = AuthConstant.MAX_PASSWORD_LENGTH)
    @JsonProperty(value = "password")
    String password;

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = "(?s).*\\S.*")
    @JsonProperty(value = "display_name")
    String displayName;

    @Size(max = 2048)
    @JsonProperty(value = "avatar_url")
    String avatarUrl;

    @NotBlank
    @Email
    @Size(max = 254)
    @JsonProperty(value = "email")
    String email;

    @JsonIgnore
    @AssertTrue
    public boolean isPasswordWithinByteLimit() {
        return password == null || (password.codePointCount(0, password.length()) >= AuthConstant.MIN_PASSWORD_LENGTH
                && password.getBytes(StandardCharsets.UTF_8).length <= 72);
    }

    @JsonIgnore
    @AssertTrue
    public boolean isAvatarValid() {
        return AvatarUrl.valid(avatarUrl);
    }
}
