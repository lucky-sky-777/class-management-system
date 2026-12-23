package com.mezon.classmanagement.backend.domain.auth.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.dto.changepassword.ChangePasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword.ForgotPasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.forgotpassword.ResetPasswordRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/auth")
@RestController
public class AuthController {

	AuthService authService;

	@PostMapping("/signin")
	public ResponseDTO<SignInResponseDto> signIn(
			@Valid
			@RequestBody SignInRequestDto signInRequestDto
	) {
		SignInResponseDto signInResponseDto = authService.signInInternal(signInRequestDto);

		return ResponseDTO.<SignInResponseDto>builder()
				.success(true)
				.message("Sign in successful")
				.data(signInResponseDto)
				.build();
	}

	@PostMapping("/signup")
	public ResponseDTO<SignUpResponseDto> signUp(
			@Valid
			@RequestBody SignUpRequestDto signUpRequestDto
	) {
		SignUpResponseDto signUpResponseDto = authService.signUpInternal(signUpRequestDto);

		return ResponseDTO.<SignUpResponseDto>builder()
				.success(true)
				.message("Sign up successful")
				.data(signUpResponseDto)
				.build();
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@PostMapping("/signout")
	public ResponseDTO<Void> signOut(
			@RequestHeader(value = "X-Refresh-Token", required = false) String refreshToken
	) {
		Authentication authentication = authService.getAuthentication();
		authService.signOut(authentication, refreshToken);

		return ResponseDTO.<Void>builder()
				.success(true)
				.message("Sign out successful")
				.build();
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@GetMapping("/user")
	public ResponseDTO<UserResponseDto> current() {
		Authentication authentication = authService.getAuthentication();
		UserResponseDto userResponseDto = authService.getCurrentUser(authentication);

		return ResponseDTO.<UserResponseDto>builder()
				.success(true)
				.message("Get current user successful")
				.data(userResponseDto)
				.build();
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@GetMapping("/state")
	public ResponseDTO<Void> validateAuthState() {
		return ResponseDTO.<Void>builder()
				.success(true)
				.message("Valid auth state")
				.build();
	}

	@PostMapping("/refresh")
	public ResponseDTO<SignInResponseDto> refresh(
			@RequestHeader(name = "X-Refresh-Token") String refreshToken
	) {
		SignInResponseDto signInResponseDto = authService.refresh(refreshToken);

		return ResponseDTO.<SignInResponseDto>builder()
				.success(true)
				.message("Refresh tokens successful")
				.data(signInResponseDto)
				.build();
	}

	@PreAuthorize("@TokenSecurity.isValid()")
	@PatchMapping("password")
	public ResponseDTO<Void> changePassword(
			@Valid @RequestBody ChangePasswordRequestDto changePasswordRequestDto
	) {
		Authentication authentication = authService.getAuthentication();
		authService.changePassword(authentication, changePasswordRequestDto);

		return ResponseDTO.ok(
				"Đổi mật khẩu thành công"
		);
	}

	@PostMapping("/forgot-password")
	public ResponseDTO<Void> forgotPassword(@Valid @RequestBody ForgotPasswordRequestDto forgotPasswordRequestDto) {
		authService.forgotPassword(forgotPasswordRequestDto);
		return ResponseDTO.ok("Mã xác nhận đã được gửi đến email");
	}

	@PostMapping("/reset-password")
	public ResponseDTO<Void> resetPassword(@Valid @RequestBody ResetPasswordRequestDto resetPasswordRequestDto) {
		authService.resetPassword(resetPasswordRequestDto);
		return ResponseDTO.ok("Đặt lại mật khẩu thành công");
	}

}
