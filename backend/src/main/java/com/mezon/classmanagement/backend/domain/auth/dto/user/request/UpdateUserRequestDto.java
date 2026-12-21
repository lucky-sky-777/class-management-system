package com.mezon.classmanagement.backend.domain.auth.dto.user.request;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import jakarta.validation.constraints.Size;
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

    @Size(max = 120, message = "Tên hiển thị không được vượt quá 120 ký tự")
    @JsonProperty(value = "display_name")
    String displayName;

    @Size(max = 1000, message = "URL ảnh đại diện không hợp lệ")
    @JsonProperty(value = "avatar_url")
    String avatarUrl;

    @Size(max = 32, message = "Số điện thoại không hợp lệ")
    @JsonProperty(value = "phone")
    String phone;

    @Size(max = 255, message = "Tên trường không được vượt quá 255 ký tự")
    @JsonProperty(value = "school")
    String school;

    @Size(max = 255, message = "Chuyên ngành không được vượt quá 255 ký tự")
    @JsonProperty(value = "major")
    String major;

}
