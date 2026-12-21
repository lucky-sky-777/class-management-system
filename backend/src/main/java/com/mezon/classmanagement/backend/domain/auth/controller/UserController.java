package com.mezon.classmanagement.backend.domain.auth.controller;

import com.mezon.classmanagement.backend.common.dto.PageResponseDto;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserProfileResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserSearchItemResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.request.UpdateUserRequestDto;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.auth.service.UserProfileFacadeService;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/users")
@RestController
public class UserController {

    UserService userService;
    UserProfileFacadeService userProfileFacadeService;
    AuthService authService;
    JwtService jwtService;

    @PreAuthorize("@TokenSecurity.isValid()")
    @PatchMapping("/{userId}")
    public ResponseDTO<UserResponseDto> update(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserRequestDto request
    ) {
        Long clientUserId = getClientUserId();
        if (!clientUserId.equals(userId)) {
            throw new GlobalException(
                    GlobalException.Type.PERMISSION_DENIED,
                    "Cannot update another user's profile"
            );
        }

        UserResponseDto response = userService.update(userId, request);

        return ResponseDTO.ok(
                "Update user successful",
                response
        );
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @GetMapping("/search")
    public ResponseDTO<PageResponseDto<UserSearchItemResponseDto>> searchUsers(
            @RequestParam(value = "q", required = false, defaultValue = "") String q,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        Long clientUserId = getClientUserId();
        Page<UserSearchItemResponseDto> response = userProfileFacadeService.searchUsers(clientUserId, q, pageable);

        return ResponseDTO.ok("Search users successful", PageResponseDto.from(response));
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @GetMapping("/{userId}/profile")
    public ResponseDTO<UserProfileResponseDto> getUserProfile(
            @PathVariable Long userId
    ) {
        Long clientUserId = getClientUserId();
        UserProfileResponseDto response = userProfileFacadeService.getUserProfile(clientUserId, userId);

        return ResponseDTO.ok("Get user profile successful", response);
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @GetMapping("/{userId}/documents")
    public ResponseDTO<List<DocumentDetailProjection>> getUserDocuments(
            @PathVariable Long userId
    ) {
        Long clientUserId = getClientUserId();
        List<DocumentDetailProjection> response = userProfileFacadeService.getUserVisibleDocuments(clientUserId, userId);

        return ResponseDTO.ok("Get user documents successful", response);
    }

    private Long getClientUserId() {
        Authentication authentication = authService.getAuthentication();
        return jwtService.extractUserIdFromAuthentication(authentication);
    }

}
