package com.mezon.classmanagement.backend.domain.clazz.dto.createandupdate;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.mezon.classmanagement.backend.common.util.AvatarUrl;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Size;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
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

	@JsonProperty(value = "name")
	@Size(max=150)
	String name;

	@JsonProperty(value = "description")
	@Size(max=4000)
	String description;

	@JsonProperty(value = "avatar_url")
	String avatarUrl;

	@JsonProperty(value = "privacy")
	Class.Privacy privacy;

	@JsonProperty("external_ai_enabled")
	Boolean externalAiEnabled;

	@JsonIgnore
	@AssertTrue
	public boolean isAvatarValid() {
		return AvatarUrl.valid(avatarUrl);
	}
}
