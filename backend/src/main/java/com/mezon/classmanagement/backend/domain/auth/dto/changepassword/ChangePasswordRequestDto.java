package com.mezon.classmanagement.backend.domain.auth.dto.changepassword;

import com.fasterxml.jackson.annotation.JsonIgnore;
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
public class ChangePasswordRequestDto {

    @NotBlank
    @Size(max = 128)
    @JsonProperty(value = "old_password")
    String oldPassword;

    @NotBlank
    @Size(min = AuthConstant.MIN_PASSWORD_LENGTH, max = AuthConstant.MAX_PASSWORD_LENGTH)
    @JsonProperty(value = "new_password")
    String newPassword;

    @JsonIgnore
    @AssertTrue
    public boolean isPasswordWithinByteLimit() {
        return newPassword == null || (newPassword.codePointCount(0, newPassword.length()) >= AuthConstant.MIN_PASSWORD_LENGTH
                && newPassword.getBytes(StandardCharsets.UTF_8).length <= 72);
    }
}
