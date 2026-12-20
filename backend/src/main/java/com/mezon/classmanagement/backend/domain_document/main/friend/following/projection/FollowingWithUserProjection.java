package com.mezon.classmanagement.backend.domain_document.main.friend.following.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.auth.entity.User;

import java.time.Instant;

public interface FollowingWithUserProjection extends IdProjection {

	Instant getSentAt();

	Long getFollowingId();

	User.Provider getFollowingProvider();

	String getFollowingUsername();

	String getFollowingDisplayName();

	String getFollowingAvatarUrl();

	String getFollowingPhone();

	String getFollowingEmail();

	String getFollowingSchool();

	String getFollowingMajor();

	Instant getFollowingJoinedAt();

}
