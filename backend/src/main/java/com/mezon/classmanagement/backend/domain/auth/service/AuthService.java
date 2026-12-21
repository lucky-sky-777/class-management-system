package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.common.constant.ForgotPasswordConstant;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.util.EmailService;
import com.mezon.classmanagement.backend.domain.auth.dto.changepassword.ChangePasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword.ForgotPasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword.ResetPasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signout.SignOutResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.entity.InvalidatedAccessToken;
import com.mezon.classmanagement.backend.domain.auth.entity.RefreshToken;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.projection.UserAuthProjection;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.GoogleUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.MezonUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.OAuthUser;
import com.mezon.classmanagement.backend.infrastructure.async.service.AsyncService;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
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
	AsyncService asyncService;
	EmbeddingService embeddingService;

	/**
	 * SignIn
	 */

	public SignInResponseDto signInInternal(SignInRequestDto request) {
		authenticate(request.getUsername(), request.getPassword());

		UserAuthProjection user = userService.findAuthByUsernameOrThrow(request.getUsername());

		return signIn(user.getId(), user.getUsername());
	}

	private void authenticate(String username, String password) {
		UsernamePasswordAuthenticationToken usernamePasswordAuthenticationToken
				= new UsernamePasswordAuthenticationToken(username, password);
		authenticationManager.authenticate(usernamePasswordAuthenticationToken);
	}

	public SignInResponseDto signInGoogle(GoogleUser googleUser) {
		return signInOAuth(googleUser);
	}

	public SignInResponseDto signInMezon(MezonUser mezonUser) {
		return signInOAuth(mezonUser);
	}

	private SignInResponseDto signInOAuth(OAuthUser oAuthUser) {
		SignUpRequestDto signUpRequest = SignUpRequestDto.builder()
				.provider(oAuthUser.getProvider())
				.providerId(oAuthUser.getSub())
				.username(oAuthUser.getCustomUsername())
				.displayName(oAuthUser.getDisplayName())
				.avatarUrl(oAuthUser.getAvatarUrl())
				.email(oAuthUser.getEmail())
				.build();

		return signIn(signUpRequest);
	}

	private SignInResponseDto signIn(SignUpRequestDto signUpRequest) {
		SignUpResponseDto signUpResponseDto = signUpOAuth(signUpRequest);

		return signIn(signUpResponseDto.getUserId(), signUpResponseDto.getUsername());
	}

	private SignInResponseDto signIn(
			Long userId,
			String username
	) {
		String accessToken = jwtService.generateAccessToken(userId, username);
		String refreshToken = jwtService.generateRefreshToken(userId, username);

		refreshTokenService.save(
				RefreshToken.builder()
						.jti(jwtService.extractJtiFromRefreshToken(refreshToken))
						.expiryDate(jwtService.extractExpiryFromRefreshToken(refreshToken))
						.build()
		);

		return SignInResponseDto.builder()
				.accessToken(accessToken)
				.refreshToken(refreshToken)
				.build();
	}

	private SignUpResponseDto signUpOAuth(SignUpRequestDto request) {
		if (userService.existsByProviderId(request.getProviderId())) {
			UserAuthProjection currentUser = userService.findByProviderIdOrThrow(request.getProviderId());

			return SignUpResponseDto.builder()
					.userId(currentUser.getId())
					.username(currentUser.getUsername())
					.build();
		}

		return signUp(request);
	}

	public SignUpResponseDto signUpInternal(SignUpRequestDto request) {
		request.setProvider(User.Provider.INTERNAL);
		request.setProviderId(null);
		return signUp(request);
	}

	private SignUpResponseDto signUp(SignUpRequestDto request) {
		User newUser = userService.createUser(request);

		try {
			asyncService.updateUserEmbedding(newUser.getUsername(), embeddingService.embedSingleDocumentText("User Info", "haha"));
		} catch (Exception e) {}

		return SignUpResponseDto.builder()
				.userId(newUser.getId())
				.username(newUser.getUsername())
				.build();
	}

	public SignOutResponseDto signOut(
			Authentication authentication,
			String rawRefreshToken
	) {
		Jwt refreshTokenJwt = null;
		if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
			try {
				refreshTokenJwt = jwtService.extractJwtFromRefreshToken(rawRefreshToken);
				refreshTokenService.revokeByJti(jwtService.extractJtiFromJwt(refreshTokenJwt));
			} catch (RuntimeException ignored) {
				refreshTokenJwt = null;
			}
		}

		Jwt accessTokenJwt = jwtService.extractJwtFromAuthentication(authentication);

		InvalidatedAccessToken newInvalidatedAccessToken = InvalidatedAccessToken.builder()
				.jti(jwtService.extractJtiFromJwt(accessTokenJwt))
				.expiryDate(jwtService.extractExpiryFromJwt(accessTokenJwt))
				.build();
		invalidatedAccessTokenService.save(newInvalidatedAccessToken);

		if (refreshTokenJwt == null) {
			return SignOutResponseDto.builder()
					.signedOutAccessToken(jwtService.extractTokenFromJwt(accessTokenJwt))
					.build();
		} else {
			return SignOutResponseDto.builder()
					.signedOutAccessToken(jwtService.extractTokenFromJwt(accessTokenJwt))
					.signedOutRefreshToken(jwtService.extractTokenFromJwt(refreshTokenJwt))
					.build();
		}
	}

	public Authentication getAuthentication() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		if (!(authentication instanceof JwtAuthenticationToken)) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, "Unauthorized");
		}
		String jti = jwtService.extractJtiFromAuthentication(authentication);
		if (invalidatedAccessTokenService.isInvalidated(jti)) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, "Unauthorized");
		}

		return authentication;
	}

	@Transactional(readOnly = true)
	public UserResponseDto getCurrentUser(Authentication authentication) {
		Long userId = jwtService.extractUserIdFromAuthentication(authentication);
		UserProfileProjection user = userService.findProfileByIdOrThrow(userId);
		return userMapper.toUserResponseDto(user);
	}

	@Transactional
	public SignInResponseDto refresh(String rawRefreshToken) {
		if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, "Refresh token is required");
		}
		String jti;
		try {
			jti = jwtService.extractJtiFromRefreshToken(rawRefreshToken);
		} catch (RuntimeException ex) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, "Invalid refresh token");
		}

		refreshTokenService.throwIfIsRevoked(jti);
		refreshTokenService.throwIfIsExpired(jti);

		refreshTokenService.revokeByJti(jti);

		Long userId = jwtService.extractUserIdFromRefreshToken(rawRefreshToken);
		String username = jwtService.extractUsernameFromRefreshToken(rawRefreshToken);

		String newAccessToken = jwtService.generateAccessToken(userId, username);
		String newRefreshToken = jwtService.generateRefreshToken(userId, username);

		RefreshToken refreshToken = RefreshToken.builder()
				.jti(jwtService.extractJtiFromRefreshToken(newRefreshToken))
				.expiryDate(jwtService.extractExpiryFromRefreshToken(newRefreshToken))
				.build();

		refreshTokenService.save(refreshToken);

		return SignInResponseDto.builder()
				.accessToken(newAccessToken)
				.refreshToken(newRefreshToken)
				.build();
	}

	public void changePassword(Authentication authentication, ChangePasswordRequestDto request) {
		String username = jwtService.extractUsernameFromAuthentication(authentication);

		try {
			authenticate(username, request.getOldPassword());
		} catch (AuthenticationException e) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, "Mật khẩu cũ không đúng");
		}

		userService.updatePassword(username, request.getNewPassword());
	}

	public void forgotPassword(ForgotPasswordRequestDto request) {
		UserAuthProjection user = userService.findByEmail(request.getEmail())
				.orElseThrow(() -> new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						"Email chưa được đăng ký tài khoản"
				));

		String otp = passwordResetTokenService.createOtp(user.getId());
		emailService.sendOtpEmail(user.getEmail(), otp, forgotPasswordConstant.OTP_EXPIRY_MINUTES);
	}

	@Transactional
	public void resetPassword(ResetPasswordRequestDto request) {
		UserAuthProjection user = userService.findByEmail(request.getEmail())
				.orElseThrow(() -> new GlobalException(GlobalException.Type.INVALID_REQUEST, "Mã xác nhận không hợp lệ"));

		passwordResetTokenService.verifyAndConsume(user.getId(), request.getCode());

		userService.updatePassword(user.getUsername(), request.getNewPassword());
	}

	/*
	noinspection
	@Deprecated
	public SignOutResponseDto signOut(SignOutRequestDto request) {
		try {
			SignedJWT signedJWT = verifyToken(request.getAccessToken());

			String jti = signedJWT.getJWTClaimsSet().getJWTID();
			Date expiryDate = signedJWT.getJWTClaimsSet().getExpirationTime();

			InvalidatedAccessToken newInvalidatedToken = InvalidatedAccessToken.builder()
					.jti(jti)
					.expiryDate(expiryDate.toInstant())
					.build();
			InvalidatedAccessToken responseInvalidatedToken = invalidatedTokenService.save(newInvalidatedToken);

			return SignOutResponseDto.builder()
					.invalidatedToken(request.getAccessToken())
					.build();
		} catch (Exception e) {
			throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, "Internal server error");
		}
	}
	*/

	/*
	noinspection
	@Deprecated
	private SignedJWT verifyToken(String token) throws JOSEException, ParseException {
		JWSVerifier verifier = new MACVerifier(JwtConstant.SIGNER_KEY.getBytes());

		SignedJWT signedJWT = SignedJWT.parse(token);

		Date expiryTime = signedJWT.getJWTClaimsSet().getExpirationTime();

		var verified = signedJWT.verify(verifier);

		if (!(verified && expiryTime.after(new Date()))) {
			//Exception throw
			return null;
		}

		return signedJWT;
	}
	*/

}
