package com.mezon.classmanagement.backend.domain_document.main.search.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain_document.main.history.search_history.dto.SearchHistoryResponseDto;
import com.mezon.classmanagement.backend.domain_document.main.history.search_history.service.SearchHistoryService;
import com.mezon.classmanagement.backend.domain_document.main.search.dto.response.SearchResultDtoProjection;
import com.mezon.classmanagement.backend.domain_document.main.search.service.SearchService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api")
@RestController
public class SearchController {

    AuthService authService;
    JwtService jwtService;

    SearchService searchService;
    SearchHistoryService searchHistoryService;

    @PreAuthorize("@TokenSecurity.isValid()")
    @GetMapping("/search")
    public ResponseDTO<List<SearchResultDtoProjection>> search(
            @RequestParam(value = "q", required = false) String q,
            @RequestParam(value = "classId", required = false) Long classId,
            @RequestParam(value = "directoryId", required = false) Long directoryId,
            @RequestParam(value = "documentId", required = false) Long documentId,
            @RequestParam(value = "mode", required = false) String mode,
            @RequestParam(value = "limit", required = false) Integer limit,
            @RequestParam(value = "minSimilarity", required = false) Double minSimilarity
    ) {
        Authentication authentication  = authService.getAuthentication();
        Long userId = jwtService.extractUserIdFromAuthentication(authentication );

        List<SearchResultDtoProjection> data = searchService.searchForUser(
                userId,
                q,
                classId,
                directoryId,
                documentId,
                mode,
                limit,
                minSimilarity
        );
        return ResponseDTO.ok("Tìm kiếm thành công", data);
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @GetMapping("/search/history")
    public ResponseDTO<List<SearchHistoryResponseDto>> getSearchHistory(
            @RequestParam(value = "limit", required = false) Integer limit
    ) {
        Authentication authentication = authService.getAuthentication();
        Long userId = jwtService.extractUserIdFromAuthentication(authentication);
        return ResponseDTO.ok(
                "Lấy lịch sử tìm kiếm thành công",
                searchHistoryService.getRecent(userId, limit)
        );
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @DeleteMapping("/search/history/{historyId}")
    public ResponseDTO<Void> deleteSearchHistory(@PathVariable("historyId") Long historyId) {
        Authentication authentication = authService.getAuthentication();
        Long userId = jwtService.extractUserIdFromAuthentication(authentication);
        searchHistoryService.deleteOne(userId, historyId);
        return ResponseDTO.ok("Xóa lịch sử tìm kiếm thành công");
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @DeleteMapping("/search/history")
    public ResponseDTO<Void> deleteAllSearchHistory() {
        Authentication authentication = authService.getAuthentication();
        Long userId = jwtService.extractUserIdFromAuthentication(authentication);
        searchHistoryService.deleteAll(userId);
        return ResponseDTO.ok("Đã xóa toàn bộ lịch sử tìm kiếm");
    }
}
