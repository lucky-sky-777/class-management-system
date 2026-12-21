package com.mezon.classmanagement.backend.domain.auth.dto.changepassword;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.common.constant.AuthConstant;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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

	@NotBlank(message = "Mật khẩu hiện tại không được để trống")
	@JsonProperty(value = "old_password")
	String oldPassword;

	@NotBlank(message = "Mật khẩu mới không được để trống")
	@Size(min = AuthConstant.MIN_PASSWORD_LENGTH, max = AuthConstant.MAX_PASSWORD_LENGTH, message = "Mật khẩu mới phải từ 6 đến 64 ký tự")
	@JsonProperty(value = "new_password")
	String newPassword;

}
