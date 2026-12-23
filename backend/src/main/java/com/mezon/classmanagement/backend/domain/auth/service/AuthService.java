package com.mezon.classmanagement.backend.domain.auth.service;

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
import com.mezon.classmanagement.backend.domain.auth.entity.InvalidatedAccessToken;
import com.mezon.classmanagement.backend.domain.auth.entity.RefreshToken;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.GoogleUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.MezonUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.OAuthUser;
import com.mezon.classmanagement.backend.domain.auth.projection.UserAuthProjection;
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

	public SignInResponseDto signInInternal(SignInRequestDto signInRequestDto) {
		authenticate(signInRequestDto.getUsername(), signInRequestDto.getPassword());

		UserAuthProjection userAuthProjection = userService.findAuthByUsernameOrThrow(signInRequestDto.getUsername());

		return signIn(userAuthProjection.getId(), userAuthProjection.getUsername());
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
		SignUpRequestDto signUpRequestDto = SignUpRequestDto.builder()
				.provider(oAuthUser.getProvider())
				.providerId(oAuthUser.getSub())
				.username(oAuthUser.getCustomUsername())
				.displayName(oAuthUser.getDisplayName())
				.avatarUrl(oAuthUser.getAvatarUrl())
				.email(oAuthUser.getEmail())
				.build();

		return signIn(signUpRequestDto);
	}

	private SignInResponseDto signIn(SignUpRequestDto signUpRequestDto) {
		SignUpResponseDto signUpResponseDto = signUpOAuth(signUpRequestDto);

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

	private SignUpResponseDto signUpOAuth(SignUpRequestDto signUpRequestDto) {
		if (userService.existsByProviderId(signUpRequestDto.getProviderId())) {
			UserAuthProjection userAuthProjection = userService.findByProviderIdOrThrow(signUpRequestDto.getProviderId());

			return SignUpResponseDto.builder()
					.userId(userAuthProjection.getId())
					.username(userAuthProjection.getUsername())
					.build();
		}

		return signUp(signUpRequestDto);
	}

	public SignUpResponseDto signUpInternal(SignUpRequestDto signUpRequestDto) {
		signUpRequestDto.setProvider(User.Provider.INTERNAL);
		signUpRequestDto.setProviderId(null);
		return signUp(signUpRequestDto);
	}

	private SignUpResponseDto signUp(SignUpRequestDto signUpRequestDto) {
		User user = userService.createUser(signUpRequestDto);

		// Personalization starts once the user has interests or document interactions.
		return SignUpResponseDto.builder()
				.userId(user.getId())
				.username(user.getUsername())
				.build();
	}

	@Transactional
	public void signOut(Authentication authentication, String rawRefreshToken) {
		Jwt jwt = jwtService.extractJwtFromAuthentication(authentication);
		if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
			Jwt refresh = jwtService.extractJwtFromRefreshToken(rawRefreshToken);
			if (!java.util.Objects.equals(jwtService.extractUserIdFromJwt(jwt), jwtService.extractUserIdFromJwt(refresh))) {
				throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.INVALID_SESSION);
			}
			refreshTokenService.revokeByJti(jwtService.extractJtiFromJwt(refresh));
		}
		invalidatedAccessTokenService.save(InvalidatedAccessToken.builder()
				.jti(jwtService.extractJtiFromJwt(jwt))
				.expiryDate(jwtService.extractExpiryFromJwt(jwt))
				.build());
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
		refreshTokenService.consume(jwtService.extractJtiFromJwt(jwt));
		Long userId = jwtService.extractUserIdFromJwt(jwt);
		String username = jwtService.extractUsernameFromJwt(jwt);

		String newAccessToken = jwtService.generateAccessToken(userId, username);
		String newRefreshToken = jwtService.generateRefreshToken(userId, username);

		Jwt next = jwtService.extractJwtFromRefreshToken(newRefreshToken);
		RefreshToken refreshToken = RefreshToken.builder()
				.jti(jwtService.extractJtiFromJwt(next))
				.expiryDate(jwtService.extractExpiryFromJwt(next))
				.build();

		refreshTokenService.save(refreshToken);

		return SignInResponseDto.builder()
				.accessToken(newAccessToken)
				.refreshToken(newRefreshToken)
				.build();
	}

	public void changePassword(Authentication authentication, ChangePasswordRequestDto changePasswordRequestDto) {
		String username = jwtService.extractUsernameFromAuthentication(authentication);

		try {
			authenticate(username, changePasswordRequestDto.getOldPassword());
		} catch (AuthenticationException authenticationException) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.INCORRECT_PASSWORD);
		}

		userService.updatePassword(username, changePasswordRequestDto.getNewPassword());
	}

	public void forgotPassword(ForgotPasswordRequestDto forgotPasswordRequestDto) {
		UserAuthProjection userAuthProjection = userService
				.findInternalByUsernameAndEmail(
						forgotPasswordRequestDto.getUsername().trim(),
						forgotPasswordRequestDto.getEmail().trim()
				)
				.orElseThrow(() -> new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						AuthenticationExceptionMessage.RESET_ACCOUNT_NOT_FOUND
				));

		String oneTimePassword = passwordResetTokenService.createOtp(userAuthProjection.getId());
		emailService.sendOtpEmail(userAuthProjection.getEmail(), oneTimePassword, forgotPasswordConstant.OTP_EXPIRY_MINUTES);
	}

	@Transactional
	public void resetPassword(ResetPasswordRequestDto resetPasswordRequestDto) {
		UserAuthProjection userAuthProjection = userService
				.findInternalByUsernameAndEmail(
						resetPasswordRequestDto.getUsername().trim(),
						resetPasswordRequestDto.getEmail().trim()
				)
				.orElseThrow(() -> new GlobalException(
						GlobalException.Type.INVALID_REQUEST,
						AuthenticationExceptionMessage.INVALID_CODE
				));

		passwordResetTokenService.verifyAndConsume(userAuthProjection.getId(), resetPasswordRequestDto.getCode());

		userService.updatePassword(userAuthProjection.getUsername(), resetPasswordRequestDto.getNewPassword());
	}
}
