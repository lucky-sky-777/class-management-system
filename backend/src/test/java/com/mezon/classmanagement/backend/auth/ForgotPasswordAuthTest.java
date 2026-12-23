package com.mezon.classmanagement.backend.auth;

import com.mezon.classmanagement.backend.common.constant.ForgotPasswordConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.common.util.EmailService;
import com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword.ForgotPasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword.ResetPasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.projection.UserAuthProjection;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.PasswordResetTokenService;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ForgotPasswordAuthTest {

	private UserRepository userRepository;
	private UserService userService;
	private PasswordResetTokenService passwordResetTokenService;
	private EmailService emailService;
	private ForgotPasswordConstant forgotPasswordConstant;
	private AuthService authService;
	private Validator validator;

	@BeforeEach
	void setUp() {
		userRepository = mock(UserRepository.class);
		userService = mock(UserService.class);
		passwordResetTokenService = mock(PasswordResetTokenService.class);
		emailService = mock(EmailService.class);
		forgotPasswordConstant = new ForgotPasswordConstant();
		forgotPasswordConstant.OTP_EXPIRY_MINUTES = 10L;

		authService = new AuthService(
				null,
				userService,
				null,
				null,
				null,
				null,
				passwordResetTokenService,
				emailService,
				forgotPasswordConstant
		);
		validator = Validation.buildDefaultValidatorFactory().getValidator();
	}

	@Test
	void userServiceFiltersInternalProviderOnly() {
		UserService realUserService = new UserService(userRepository, null, null);
		UserAuthProjection projection = mockProjection(10L, "alice", "alice@example.com");
		when(userRepository.findByUsernameAndEmailAndProvider("alice", "alice@example.com", User.Provider.INTERNAL))
				.thenReturn(Optional.of(projection));

		Optional<UserAuthProjection> result = realUserService.findInternalByUsernameAndEmail("alice", "alice@example.com");

		assertTrue(result.isPresent());
		assertEquals(10L, result.get().getId());
		verify(userRepository).findByUsernameAndEmailAndProvider("alice", "alice@example.com", User.Provider.INTERNAL);
	}

	@Test
	void forgotPasswordLooksUpInternalUserByTrimmedUsernameAndEmail() {
		UserAuthProjection projection = mockProjection(42L, "student1", "shared@example.com");
		when(userService.findInternalByUsernameAndEmail("student1", "shared@example.com"))
				.thenReturn(Optional.of(projection));
		when(passwordResetTokenService.createOtp(42L)).thenReturn("ABC123");

		ForgotPasswordRequestDto request = ForgotPasswordRequestDto.builder()
				.username("  student1  ")
				.email("  shared@example.com ")
				.build();

		authService.forgotPassword(request);

		verify(userService).findInternalByUsernameAndEmail("student1", "shared@example.com");
		verify(passwordResetTokenService).createOtp(42L);
		verify(emailService).sendOtpEmail("shared@example.com", "ABC123", 10L);
	}

	@Test
	void forgotPasswordRejectsMismatchedOrNonInternalAccount() {
		when(userService.findInternalByUsernameAndEmail("oauth_user", "shared@example.com"))
				.thenReturn(Optional.empty());

		ForgotPasswordRequestDto request = ForgotPasswordRequestDto.builder()
				.username("oauth_user")
				.email("shared@example.com")
				.build();

		GlobalException exception = assertThrows(GlobalException.class, () -> authService.forgotPassword(request));

		assertEquals(GlobalException.Type.NOT_EXISTS.getCode(), exception.getCode());
		assertEquals(AuthenticationExceptionMessage.RESET_ACCOUNT_NOT_FOUND, exception.getMessage());
		verifyNoInteractions(passwordResetTokenService, emailService);
	}

	@Test
	void resetPasswordVerifiesOtpAndUpdatesMatchedInternalUser() {
		UserAuthProjection projection = mockProjection(99L, "student2", "shared@example.com");
		when(userService.findInternalByUsernameAndEmail("student2", "shared@example.com"))
				.thenReturn(Optional.of(projection));

		ResetPasswordRequestDto request = ResetPasswordRequestDto.builder()
				.username(" student2 ")
				.email(" shared@example.com ")
				.code("XYZ789")
				.newPassword("NewStrongPass1!")
				.build();

		authService.resetPassword(request);

		verify(userService).findInternalByUsernameAndEmail("student2", "shared@example.com");
		verify(passwordResetTokenService).verifyAndConsume(99L, "XYZ789");
		verify(userService).updatePassword("student2", "NewStrongPass1!");
	}

	@Test
	void resetPasswordRejectsWhenUsernameAndEmailDoNotMatchInternalUser() {
		when(userService.findInternalByUsernameAndEmail("student1", "other@example.com"))
				.thenReturn(Optional.empty());

		ResetPasswordRequestDto request = ResetPasswordRequestDto.builder()
				.username("student1")
				.email("other@example.com")
				.code("XYZ789")
				.newPassword("NewStrongPass1!")
				.build();

		GlobalException exception = assertThrows(GlobalException.class, () -> authService.resetPassword(request));

		assertEquals(GlobalException.Type.INVALID_REQUEST.getCode(), exception.getCode());
		assertEquals(AuthenticationExceptionMessage.INVALID_CODE, exception.getMessage());
		verifyNoInteractions(passwordResetTokenService);
		verify(userService, never()).updatePassword(anyString(), anyString());
	}

	@Test
	void dtosRequireNonBlankUsername() {
		ForgotPasswordRequestDto forgot = ForgotPasswordRequestDto.builder()
				.username("   ")
				.email("shared@example.com")
				.build();
		ResetPasswordRequestDto reset = ResetPasswordRequestDto.builder()
				.username("")
				.email("shared@example.com")
				.code("ABC123")
				.newPassword("ValidPass123!")
				.build();

		assertFalse(validator.validate(forgot).isEmpty());
		assertFalse(validator.validate(reset).isEmpty());
	}

	private static UserAuthProjection mockProjection(Long id, String username, String email) {
		UserAuthProjection projection = mock(UserAuthProjection.class);
		when(projection.getId()).thenReturn(id);
		when(projection.getUsername()).thenReturn(username);
		when(projection.getEmail()).thenReturn(email);
		return projection;
	}
}
