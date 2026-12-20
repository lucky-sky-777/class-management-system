package com.mezon.classmanagement.backend.domain_document.main.friend.friend.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.auth.entity.User;

import java.time.Instant;

public interface FriendWithUserProjection extends IdProjection {

	Instant getFriendedAt();

	Long getFriendId();

	User.Provider getFriendProvider();

	String getFriendUsername();

	String getFriendDisplayName();

	String getFriendAvatarUrl();

	String getFriendPhone();

	String getFriendEmail();

	String getFriendSchool();

	String getFriendMajor();

	Instant getFriendJoinedAt();

}
