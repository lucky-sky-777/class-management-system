package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class ClassExceptionMessage {

	public static final String CANNOT_ADD_BANNED_USER = "Cannot add a banned user to a class";
	public static final String CANNOT_REMOVE_ADMIN = "Cannot remove owner or last administrator";
	public static final String CLASS_NOT_EXISTS = "Class not exists";
	public static final String CLASS_NOT_FOUND = "Class not found";
	public static final String JOIN_REQUEST_EXISTS = "Join class request exists";
	public static final String JOIN_REQUEST_NOT_FOUND = "Join class request not found";
	public static final String JOIN_REQUEST_REQUIRED = "User must have a pending join request before being added";
	public static final String MEMBERSHIP_REQUIRED = "Only members can leave a class";
	public static final String REQUEST_NOT_PENDING = "Not a pending request";
	public static final String USER_EXISTS = "Class user exists";
	public static final String USER_NOT_FOUND = "Class user not found";
}
