package com.mezon.classmanagement.backend.domain.clazz.dto.createandupdate;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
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
public final class CreateAndUpdateClassRequestDto {

	@Size(max = 255, message = "Tên lớp không được vượt quá 255 ký tự")
	@JsonProperty(value = "name")
	String name;

	@Size(max = 2000, message = "Mô tả không được vượt quá 2000 ký tự")
	@JsonProperty(value = "description")
	String description;

	@Size(max = 1000, message = "URL ảnh đại diện không hợp lệ")
	@JsonProperty(value = "avatar_url")
	String avatarUrl;

	@JsonProperty(value = "privacy")
	Class.Privacy privacy;

}
