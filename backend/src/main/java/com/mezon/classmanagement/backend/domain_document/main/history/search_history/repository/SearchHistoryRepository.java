package com.mezon.classmanagement.backend.domain_document.main.history.search_history.repository;

import com.mezon.classmanagement.backend.domain_document.main.history.search_history.entity.SearchHistory;
import com.mezon.classmanagement.backend.domain_document.main.history.search_history.projection.SearchHistoryProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SearchHistoryRepository extends JpaRepository<SearchHistory, Long> {

    @Query(value = """
        SELECT
            t.id           AS "id",
            t.search_query AS "searchQuery",
            t.searched_at  AS "searchedAt"
        FROM (
            SELECT DISTINCT ON (LOWER(TRIM(sh.search_query)))
                sh.id,
                sh.search_query,
                sh.searched_at
            FROM search_histories sh
            WHERE sh.user_id = :userId
            ORDER BY LOWER(TRIM(sh.search_query)), sh.searched_at DESC
        ) t
        ORDER BY t.searched_at DESC
        LIMIT :limit
        """, nativeQuery = true)
    List<SearchHistoryProjection> findRecentByUserId(
            @Param("userId") Long userId,
            @Param("limit") int limit
    );

    long deleteByIdAndUser_Id(Long id, Long userId);

    void deleteAllByUser_Id(Long userId);

}
