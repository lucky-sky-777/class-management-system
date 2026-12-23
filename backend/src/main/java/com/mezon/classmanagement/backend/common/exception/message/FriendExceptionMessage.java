package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class FriendExceptionMessage {

	public static final String ALREADY_FOLLOWING = "Already following this user";
	public static final String BANNED_USER = "Cannot follow banned user";
	public static final String BATCH_TOO_LARGE = "Cannot query more than %s user IDs at once";
	public static final String FOLLOWER_NOT_FOUND = "Follower not found";
	public static final String FRIENDSHIP_NOT_FOUND = "Friendship not found";
	public static final String NOT_FOLLOWING = "Not following this user";
	public static final String SELF_FOLLOW = "Cannot follow yourself";
}
