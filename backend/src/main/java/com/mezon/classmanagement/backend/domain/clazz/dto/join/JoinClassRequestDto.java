package com.mezon.classmanagement.backend.domain.clazz.dto.join;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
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
public final class JoinClassRequestDto {

	@NotBlank(message = "Mã lớp không được để trống")
	@Size(max = 32, message = "Mã lớp không hợp lệ")
	@JsonProperty(value = "class_code")
	String classCode;

	@Size(max = 500, message = "Lời nhắn không được vượt quá 500 ký tự")
	@JsonProperty(value = "message")
	String message;

}
