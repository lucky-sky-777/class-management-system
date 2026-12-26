package com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword;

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

@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public class ForgotPasswordRequestDto {

    @NotBlank
    @Size(max = 128)
    @JsonProperty(value = "username")
    String username;

    @NotBlank
    @Email
    @Size(max = 254)
    @JsonProperty(value = "email")
    String email;

}
