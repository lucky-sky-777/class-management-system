package com.mezon.classmanagement.backend.domain.friend.suggestion.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.friend.suggestion.dto.FriendSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain.friend.suggestion.service.FriendSuggestionService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@PreAuthorize("@TokenSecurity.isValid()")
@RequestMapping("/api/friends/suggestions")
@RestController
public class FriendSuggestionController {

    FriendSuggestionService friendSuggestionService;
    AuthService authService;
    JwtService jwtService;

    @GetMapping
    public ResponseDTO<List<FriendSuggestionResponseDto>> getSuggestions(
            @RequestParam(required = false) Long classId,
            @RequestParam(defaultValue = "20") Integer limit
    ) {
        Authentication authentication = authService.getAuthentication();
        Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

        List<FriendSuggestionResponseDto> response = friendSuggestionService.getSuggestions(clientUserId, classId, limit);
        return ResponseDTO.ok("Fetch friend suggestions successfully", response);
    }

}
