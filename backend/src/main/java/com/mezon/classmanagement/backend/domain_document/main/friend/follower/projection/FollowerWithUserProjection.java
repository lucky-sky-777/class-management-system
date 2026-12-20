package com.mezon.classmanagement.backend.domain_document.main.friend.follower.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.auth.entity.User;

import java.time.Instant;

public interface FollowerWithUserProjection extends IdProjection {

	Instant getReceivedAt();

	Long getFollowerId();

	User.Provider getFollowerProvider();

	String getFollowerUsername();

	String getFollowerDisplayName();

	String getFollowerAvatarUrl();

	String getFollowerPhone();

	String getFollowerEmail();

	String getFollowerSchool();

	String getFollowerMajor();

	Instant getFollowerJoinedAt();

}
