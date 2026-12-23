package com.mezon.classmanagement.backend.common.security;

import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.deprecated.activity.repository.ActivityRepository;
import com.mezon.classmanagement.backend.domain.deprecated.fund.repository.FundRepository;
import com.mezon.classmanagement.backend.domain.deprecated.group.repository.GroupRepository;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.entity.GroupUser;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.repository.GroupUserRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component("ClassResourceAccess")
@RequiredArgsConstructor
public class ClassResourceAccess {
	private final AuthService auth;
	private final JwtService tokens;
	private final ClassUserRepository members;
	private final GroupRepository groups;
	private final GroupUserRepository groupUsers;
	private final ActivityRepository activities;
	private final FundRepository funds;

	public boolean member(Long classId, Long userId) {
		return userId != null && members.existsByClazz_IdAndUser_Id(classId, userId);
	}

	public boolean group(Long classId, Long groupId) {
		return groupId != null && groups.existsByClazz_IdAndId(classId, groupId);
	}

	public boolean activity(Long classId, Long activityId) {
		return activityId != null && activities.existsByClazz_IdAndId(classId, activityId);
	}

	public boolean fund(Long classId, Long fundId) {
		return fundId != null && funds.existsByClazz_IdAndId(classId, fundId);
	}

	public List<Long> ledGroups(Long classId, Long actor) {
		return groupUsers.findGroupIds(classId, actor, GroupUser.Role.GROUP_LEADER);
	}

	public boolean manageGroup(Long classId, Long groupId) {
		Long actor = tokens.extractUserIdFromAuthentication(auth.getAuthentication());
		var access = members.findAccessByClazz_IdAndUser_Id(classId, actor).orElse(null);
		return ClassAccessPolicy.active(access) && group(classId, groupId)
				&& (access.getRole() == ClassRole.CLASS_ADMIN
				|| groupUsers.findByClazz_IdAndGroup_IdAndUser_Id(classId, groupId, actor)
						.map(user -> user.getRole() == GroupUser.Role.GROUP_LEADER).orElse(false));
	}
}
