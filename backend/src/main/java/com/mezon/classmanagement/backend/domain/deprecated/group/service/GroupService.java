package com.mezon.classmanagement.backend.domain.deprecated.group.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.annotation.RequireClassSecurity;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.deprecated.group.dto.CreateAndUpdateGroupRequestDto;
import com.mezon.classmanagement.backend.domain.deprecated.group.dto.GroupIdResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.group.dto.GroupResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.group.entity.Group;
import com.mezon.classmanagement.backend.domain.deprecated.group.mapper.GroupMapper;
import com.mezon.classmanagement.backend.domain.deprecated.group.projection.GroupDetailProjection;
import com.mezon.classmanagement.backend.domain.deprecated.group.repository.GroupRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@SuppressWarnings({WarningConstant.BOOLEAN_METHOD_IS_ALWAYS_INVERTED})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class GroupService {

    /**
     * Repository
     */

    GroupRepository groupRepository;

    /**
     * Mapper
     */

    GroupMapper groupMapper;

    @RequireClassSecurity
    @Transactional
    @PreAuthorize("@ClassSecurity.adminOnly(#classId)")
    public GroupResponseDto createGroup(Long classId, CreateAndUpdateGroupRequestDto request) {
        Class clazz = Class.builder()
                .id(classId)
                .build();

        Group newGroup = groupMapper.toGroup(request);
        newGroup.setClazz(clazz);

        Group responseGroup = save(newGroup);

        return groupMapper.toGroupResponseDto(responseGroup);
    }

    @RequireClassSecurity
    @Transactional
    @PreAuthorize("@ClassResourceAccess.manageGroup(#classId, #groupId)")
    public GroupResponseDto updateGroup(Long classId, Long groupId, CreateAndUpdateGroupRequestDto request) {
        Group currentGroup = findByClassIdAndGroupIdOrThrow(classId, groupId);

        groupMapper.updateGroupFromRequestDto(request, currentGroup);

        Group responseGroup = save(currentGroup);

        return groupMapper.toGroupResponseDto(responseGroup);
    }

    @RequireClassSecurity
    @Transactional
    @PreAuthorize("@ClassSecurity.adminOnly(#classId) and @ClassResourceAccess.group(#classId, #groupId)")
    public GroupIdResponseDto deleteGroup(Long classId, Long groupId) {
        Group currentGroup = findByClassIdAndGroupIdOrThrow(classId, groupId);

        delete(currentGroup);

        return GroupIdResponseDto.builder()
                .groupId(currentGroup.getId())
                .build();
    }

    @RequireClassSecurity
    @Transactional(readOnly = true)
    @PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
    public List<GroupDetailProjection> getGroups(Long classId) {
        return getByClassId(classId);
    }

    /**
     * Action
     */

    @Transactional
    public Group save(Group group) {
        return groupRepository.save(group);
    }

    @Transactional
    public void delete(Group group) {
        groupRepository.delete(group);
    }

    /**
     * Find
     */

    @Transactional
    public List<Group> findAllById(Iterable<Long> ids) {
        return groupRepository.findAllById(ids);
    }

    @Transactional(readOnly = true)
    public List<Group> findByClassId(Long classId) {
        return groupRepository
                .findByClazz_Id(classId);
    }

    @Transactional(readOnly = true)
    public List<GroupDetailProjection> getByClassId(Long classId) {
        return groupRepository
                .getByClazz_IdOrderByCreatedAtAsc(classId);
    }

    @Transactional(readOnly = true)
    public Group findByClassIdAndGroupIdOrThrow(Long classId, Long groupId) {
        return groupRepository
                .findByClazz_IdAndId(classId, groupId)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, "Group not found")
                );
    }

    /**
     * Exists
     */

    @Transactional(readOnly = true)
    public boolean existsByClassIdAndGroupId(Long classId, Long groupId) {
        return groupRepository.existsByClazz_IdAndId(classId, groupId);
    }

    @Transactional(readOnly = true)
    public void throwIfNotExistsByClassIdAndGroupId(Long classId, Long groupId) {
        if (!existsByClassIdAndGroupId(classId, groupId)) {
            throw new GlobalException(GlobalException.Type.NOT_EXISTS, "Group not found");
        }
    }

}