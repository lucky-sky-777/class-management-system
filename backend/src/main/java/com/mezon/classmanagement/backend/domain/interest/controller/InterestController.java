package com.mezon.classmanagement.backend.domain.interest.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.InterestExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.interest.dto.request.UpdateInterestRequest;
import com.mezon.classmanagement.backend.domain.interest.dto.response.InterestResponse;
import com.mezon.classmanagement.backend.domain.interest.projection.InterestDetailProjection;
import com.mezon.classmanagement.backend.domain.interest.service.InterestService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@SuppressWarnings({WarningConstant.UNUSED})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RestController
@RequestMapping("/api/interests")
@RequiredArgsConstructor
public class InterestController {

    InterestService interestService;
    AuthService authService;
    JwtService jwtService;

    @GetMapping("/users/{userId}")
    public ResponseDTO<InterestDetailProjection> getUserInterests(
            @PathVariable("userId") Long userId
    ) {
        InterestDetailProjection interestDetailProjection = interestService.getUserInterests(userId);
        return ResponseDTO.ok("Get user interests successful", interestDetailProjection);
    }

    @PutMapping("/users/{userId}")
    public ResponseEntity<InterestResponse> registerOrUpdateInterests(
            @PathVariable("userId") Long userId,
            @Valid @RequestBody UpdateInterestRequest updateInterestRequest
    ) {
        Authentication authentication = authService.getAuthentication();
        Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);
        if (!clientUserId.equals(userId)) {
            throw new GlobalException(
                    GlobalException.Type.PERMISSION_DENIED,
                    InterestExceptionMessage.CANNOT_UPDATE_INTERESTS
            );
        }

        InterestResponse interestResponse = interestService.registerOrUpdateInterests(userId, updateInterestRequest);
        return ResponseEntity.ok(interestResponse);
    }

}
