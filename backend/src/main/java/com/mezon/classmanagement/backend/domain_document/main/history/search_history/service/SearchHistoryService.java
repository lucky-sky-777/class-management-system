package com.mezon.classmanagement.backend.domain_document.main.history.search_history.service;

import com.mezon.classmanagement.backend.common.exeption.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain_document.main.history.search_history.entity.SearchHistory;
import com.mezon.classmanagement.backend.domain_document.main.history.search_history.projection.SearchHistoryProjection;
import com.mezon.classmanagement.backend.domain_document.main.history.search_history.repository.SearchHistoryRepository;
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
        SearchHistory history = SearchHistory.builder()
                .user(userRepository.getReferenceById(userId))
                .searchQuery(query.trim())
                .build();
        searchHistoryRepository.save(history);
    }

    @Transactional(readOnly = true)
    public List<SearchHistoryProjection> getRecent(Long userId, Integer limit) {
        int size = (limit == null) ? DEFAULT_HISTORY_LIMIT : limit;
        if (size < 1 || size > MAX_HISTORY_LIMIT) {
            throw new GlobalException(
                    GlobalException.Type.INVALID_REQUEST,
                    "limit phải trong khoảng 1 - " + MAX_HISTORY_LIMIT
            );
        }
        return searchHistoryRepository.findRecentByUserId(userId, size);
    }

    @Transactional
    public void deleteOne(Long userId, Long historyId) {
        long deleted = searchHistoryRepository.deleteByIdAndUser_Id(historyId, userId);
        if (deleted == 0) {
            throw new GlobalException(
                    GlobalException.Type.NOT_EXISTS,
                    "Không tìm thấy lịch sử tìm kiếm"
            );
        }
    }

    @Transactional
    public void deleteAll(Long userId) {
        searchHistoryRepository.deleteAllByUser_Id(userId);
    }

}