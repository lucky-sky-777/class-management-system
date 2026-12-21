package com.mezon.classmanagement.backend.domain.clazz.suggestion.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.dto.ClassSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.service.ClassSuggestionService;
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
@RequestMapping("/api/classes/suggestions")
@RestController
public class ClassSuggestionController {

    ClassSuggestionService classSuggestionService;
    AuthService authService;
    JwtService jwtService;

    @PreAuthorize("@TokenSecurity.isValid()")
    @GetMapping
    public ResponseDTO<List<ClassSuggestionResponseDto>> getSuggestions(
            @RequestParam(defaultValue = "10") Integer limit
    ) {
        Authentication authentication = authService.getAuthentication();
        Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

        List<ClassSuggestionResponseDto> response = classSuggestionService.getSuggestions(clientUserId, limit);
        return ResponseDTO.ok("Fetch class suggestions successfully", response);
    }

}
