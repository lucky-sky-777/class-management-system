package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class AuthenticationExceptionMessage {

	public static final String ADMIN_ONLY = "Chỉ Admin được phép làm việc này";
	public static final String CANNOT_UPDATE_PROFILE = "Cannot update another user's profile";
	public static final String CLASS_MEMBERS_ONLY = "Chỉ thành viên lớp được phép làm việc này";
	public static final String DOCUMENT_ACCESS_DENIED = "Bạn không có quyền truy cập tài liệu này";
	public static final String EXPIRED_AUTHORIZATION_CODE = "OAuth authorization code expired";
	public static final String EXPIRED_CODE = "Mã xác nhận đã hết hạn";
	public static final String EXPIRED_REFRESH_TOKEN = "Refresh token expired";
	public static final String GOOGLE_SIGN_IN_FAILED = "Sign in with Google failed";
	public static final String INCORRECT_CODE = "Mã xác nhận không đúng";
	public static final String INCORRECT_PASSWORD = "Mật khẩu cũ không đúng";
	public static final String INVALID_CODE = "Mã xác nhận không hợp lệ";
	public static final String INVALID_ORIGIN = "Invalid sign-in origin";
	public static final String INVALID_REFRESH_TOKEN = "Invalid refresh token";
	public static final String INVALID_SESSION = "Invalid session";
	public static final String INVALID_STATE = "Invalid sign-in state";
	public static final String MEZON_SIGN_IN_FAILED = "Sign in with Mezon failed";
	public static final String MISSING_AUTHORIZATION_CODE = "OAuth authorization code not found";
	public static final String MISSING_REFRESH_TOKEN = "Refresh token not found";
	public static final String PERMISSION_REQUIRED = "Yêu cầu quyền: %s";
	public static final String PROVIDER_NOT_FOUND = "User provider not found";
	public static final String REVOKED_REFRESH_TOKEN = "Refresh token revoked";
	public static final String TOKEN_SIGNING_FAILED = "Sign token failed";
	public static final String TOO_MANY_ATTEMPTS = "Bạn đã nhập sai quá số lần cho phép, vui lòng yêu cầu mã mới";
	public static final String UNAUTHORIZED = "Unauthorized";
	public static final String UNREGISTERED_EMAIL = "Email chưa được đăng ký tài khoản";
	public static final String UNSUPPORTED_PROVIDER = "Hệ thống chưa hỗ trợ đăng nhập bằng: %s";
	public static final String USED_AUTHORIZATION_CODE = "OAuth authorization code already used";
	public static final String USER_EXISTS = "User exists";
	public static final String USER_NOT_EXISTS = "User does not exit";
	public static final String USER_NOT_FOUND = "User not found";
	public static final String ENCODED_SIGN_IN_FAILURE = "Sign-in%20failed";
}
