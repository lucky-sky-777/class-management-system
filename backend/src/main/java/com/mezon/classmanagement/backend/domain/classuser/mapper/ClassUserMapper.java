package com.mezon.classmanagement.backend.domain.classuser.mapper;

import com.mezon.classmanagement.backend.config.MapStructConfig;
import com.mezon.classmanagement.backend.domain.classuser.dto.ClassUserResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserPermissionsRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserRoleAndPermissionRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserRoleRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.entity.ClassUser;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(config = MapStructConfig.class)
public interface ClassUserMapper {
	@BeanMapping(ignoreByDefault = true, nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
	@Mapping(target = "role", source = "role")
	void updateClassUserFromRoleRequestDto(UpdateClassUserRoleRequestDto updateClassUserRoleRequestDto, @MappingTarget ClassUser classUser);

	@BeanMapping(ignoreByDefault = true, nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
	@Mapping(target = "permissions", source = "permissions")
	void updateClassUserFromPermissionsRequestDto(UpdateClassUserPermissionsRequestDto updateClassUserPermissionsRequestDto, @MappingTarget ClassUser classUser);

	@BeanMapping(ignoreByDefault = true, nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
	@Mapping(target = "role", source = "role")
	@Mapping(target = "permissions", source = "permissions")
	void updateClassUserFromRoleAndPermissionRequestDto(UpdateClassUserRoleAndPermissionRequestDto updateClassUserRoleAndPermissionRequestDto, @MappingTarget ClassUser classUser);

	@Mapping(source = "clazz.id", target = "classId")
	@Mapping(source = "user.id", target = "userId")
	ClassUserResponseDto toClassUserResponseDto(ClassUser classUser);
}
