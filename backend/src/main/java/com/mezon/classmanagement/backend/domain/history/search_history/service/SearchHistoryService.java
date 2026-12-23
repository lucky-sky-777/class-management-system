package com.mezon.classmanagement.backend.domain.history.search_history.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.SearchExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.history.search_history.entity.SearchHistory;
import com.mezon.classmanagement.backend.domain.history.search_history.projection.SearchHistoryProjection;
import com.mezon.classmanagement.backend.domain.history.search_history.repository.SearchHistoryRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class SearchHistoryService {

    private static final int DEFAULT_HISTORY_LIMIT = 5;
    private static final int MAX_HISTORY_LIMIT = 50;

    SearchHistoryRepository searchHistoryRepository;
    UserRepository userRepository;

    @Async("apiExecutor")
    @Transactional
    public void saveAsync(Long userId, String query) {
        if (userId == null || query == null || query.isBlank()) {
            return;
        }
        SearchHistory searchHistory = SearchHistory.builder()
                .user(userRepository.getReferenceById(userId))
                .searchQuery(query.trim())
                .build();
        searchHistoryRepository.save(searchHistory);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#userId)")
    public List<SearchHistoryProjection> getRecent(Long userId, Integer limit) {
        int size = (limit == null) ? DEFAULT_HISTORY_LIMIT : limit;
        if (size < 1 || size > MAX_HISTORY_LIMIT) {
            throw new GlobalException(
                    GlobalException.Type.INVALID_REQUEST,
                    SearchExceptionMessage.INVALID_LIMIT.formatted(MAX_HISTORY_LIMIT)
            );
        }

        return searchHistoryRepository.findRecentByUserId(userId, size);
    }

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#userId)")
    public void deleteOne(Long userId, Long historyId) {
        long deleted = searchHistoryRepository.deleteKeyword(historyId, userId);
        if (deleted == 0) {
            throw new GlobalException(
                    GlobalException.Type.NOT_EXISTS,
                    SearchExceptionMessage.HISTORY_NOT_FOUND
            );
        }
    }

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#userId)")
    public void deleteAll(Long userId) {
        searchHistoryRepository.deleteAllByUser_Id(userId);
    }

}