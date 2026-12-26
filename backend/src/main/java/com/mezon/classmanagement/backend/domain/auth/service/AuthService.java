package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.common.security.RateLimits;
import java.util.UUID;
import com.mezon.classmanagement.backend.common.constant.ForgotPasswordConstant;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.common.util.EmailService;
import com.mezon.classmanagement.backend.domain.auth.dto.changepassword.ChangePasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword.ForgotPasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword.ResetPasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.entity.RefreshToken;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class AuthService {

	AuthenticationManager authenticationManager;
	UserService userService;
	UserMapper userMapper;
	JwtService jwtService;
	InvalidatedAccessTokenService invalidatedAccessTokenService;
	RefreshTokenService refreshTokenService;
	PasswordResetTokenService passwordResetTokenService;
	EmailService emailService;
	ForgotPasswordConstant forgotPasswordConstant;

	/**
	 * SignIn
	 */

	AuthSessions sessions;
	RateLimits rateLimits;

	@Transactional
	public SignInResponseDto signInInternal(SignInRequestDto request) {
		String username = request.getUsername();
		try {
			User user = userService.lockInternal(username);
			rateLimits.checkFailures(username);
			authenticate(username, request.getPassword());
			return issue(user.getId(), user.getUsername(), sessions.open(user.getId()));
		} catch (AuthenticationException | GlobalException failure) {
			if (failure instanceof GlobalException e && e.getCode() != 401) throw e;
			rateLimits.failedLogin(username);
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.UNAUTHORIZED);
		}
	}

	private void authenticate(String username, String password) {
		UsernamePasswordAuthenticationToken usernamePasswordAuthenticationToken
				= new UsernamePasswordAuthenticationToken(username, password);
		authenticationManager.authenticate(usernamePasswordAuthenticationToken);
	}

	@Transactional
	public SignInResponseDto signInOAuth(Long id, User.Provider provider) {
		User user = userService.lockActive(id);
		if (provider == User.Provider.INTERNAL || user.getProvider() != provider) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION);
		}
		return issue(id, user.getUsername(), sessions.open(id));
	}

	private SignInResponseDto issue(Long userId, String username, UUID sessionId) {
		String accessToken = jwtService.generateAccessToken(userId, username, sessionId);
		String refreshToken = jwtService.generateRefreshToken(userId, username, sessionId);
		Jwt next = jwtService.extractJwtFromRefreshToken(refreshToken);

		refreshTokenService.save(
				RefreshToken.builder()
						.sessionId(sessionId)
						.jti(next.getId())
						.expiryDate(next.getExpiresAt())
						.build()
		);

		return SignInResponseDto.builder()
				.accessToken(accessToken)
				.refreshToken(refreshToken)
				.build();
	}

	public SignUpResponseDto signUpInternal(SignUpRequestDto signUpRequestDto) {
		User user = userService.createUser(signUpRequestDto);

		// Personalization starts once the user has interests or document interactions.
		return SignUpResponseDto.builder()
				.userId(user.getId())
				.username(user.getUsername())
				.build();
	}

	@Transactional
	public void signOut(Authentication authentication) {
		sessions.revoke(jwtService.extractJwtFromAuthentication(authentication));
	}

	public Authentication getAuthentication() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		if (!(authentication instanceof JwtAuthenticationToken)) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.UNAUTHORIZED);
		}
		String jti = jwtService.extractJtiFromAuthentication(authentication);
		if (invalidatedAccessTokenService.isInvalidated(jti)) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.UNAUTHORIZED);
		}

		return authentication;
	}

	@Transactional(readOnly = true)
	public UserResponseDto getCurrentUser(Authentication authentication) {
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);
		UserProfileProjection userProfileProjection = userService.findProfileByIdOrThrow(userId);
		return userMapper.toUserResponseDto(userProfileProjection);
	}

	@Transactional
	public SignInResponseDto refresh(String rawRefreshToken) {
		Jwt jwt = jwtService.extractJwtFromRefreshToken(rawRefreshToken);
		UUID sessionId = sessions.sessionId(jwt);
		rateLimits.take("refresh", sessionId.toString(), 30, 60);
		sessions.extend(sessionId);
		refreshTokenService.consume(jwt.getId());
		return issue(jwtService.extractUserIdFromJwt(jwt), jwtService.extractUsernameFromJwt(jwt), sessionId);
	}

	@Transactional
	public void changePassword(Authentication authentication, ChangePasswordRequestDto changePasswordRequestDto) {
		String username = jwtService.extractUsernameFromAuthentication(authentication);
		userService.lockInternal(username);

		try {
			authenticate(username, changePasswordRequestDto.getOldPassword());
		} catch (AuthenticationException authenticationException) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.INCORRECT_PASSWORD);
		}

		userService.updatePassword(username, changePasswordRequestDto.getNewPassword());
	}

	public void forgotPassword(ForgotPasswordRequestDto forgotPasswordRequestDto) {
		rateLimits.take("forgot", forgotPasswordRequestDto.getUsername(), 3, 900);
		userService.findInternalByUsernameAndEmail(forgotPasswordRequestDto.getUsername().trim(),
				forgotPasswordRequestDto.getEmail().trim()).ifPresent(user -> {
			String code = passwordResetTokenService.createOtp(user.getId());
			if (code != null) emailService.sendOtpEmail(user.getEmail(), code, forgotPasswordConstant.OTP_EXPIRY_MINUTES);
		});
	}

	// The OTP transaction commits failed attempts before the HTTP error is raised.
	public void resetPassword(ResetPasswordRequestDto request) {
		boolean accepted = userService.findInternalByUsernameAndEmail(request.getUsername().trim(), request.getEmail().trim())
				.map(user -> passwordResetTokenService.verifyAndConsume(user.getId(), request.getCode(), request.getNewPassword()))
				.orElse(false);
		if (!accepted) throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.INVALID_CODE);
	}
}
