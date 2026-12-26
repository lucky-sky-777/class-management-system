package com.mezon.classmanagement.backend.search;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.history.search_history.service.SearchHistoryService;
import com.mezon.classmanagement.backend.domain.search.repository.SearchRepository;
import com.mezon.classmanagement.backend.domain.search.service.SearchService;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.repository.DocumentChunkRepository;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

class SearchServiceRegressionTest {

    private final EmbeddingService embeddingService = mock(EmbeddingService.class);
    private final SearchHistoryService searchHistoryService = mock(SearchHistoryService.class);
    private final SearchRepository searchRepository = mock(SearchRepository.class);
    private final TagService tagService = mock(TagService.class);
    private final SearchService searchService = new SearchService(embeddingService, mock(DocumentChunkRepository.class),
            searchHistoryService, searchRepository, tagService);

    @Test
    void rejectsInvalidInputsBeforeRecordingHistory() {
        assertThatThrownBy(() -> searchService.searchForUser(1L, "x".repeat(201), null, null, null, null, 51, null))
                .isInstanceOf(GlobalException.class).hasMessage("Từ khóa tối đa 200 ký tự");
        assertThatThrownBy(() -> searchService.searchForUser(1L, "abc", null, null, null, null, 51, null))
                .isInstanceOf(GlobalException.class).hasMessage("limit phải trong khoảng 1 - 50");
        assertThatThrownBy(() -> searchService.searchForUser(1L, "abc", null, null, null, "other", 1, null))
                .isInstanceOf(GlobalException.class).hasMessage("mode phải là semantic, keyword, exact, autotag hoặc hybrid");

        verifyNoInteractions(searchHistoryService, searchRepository, embeddingService, tagService);
    }

    @Test
    void keywordSearchEscapesWildcardsAndRecordsTrimmedQueryAfterSearch() {
        assertThat(searchService.searchForUser(1L, " a%b_ ", 2L, 3L, 4L, " KEYWORD ", 5, null)).isEmpty();

        InOrder inOrder = inOrder(searchRepository, searchHistoryService);
        inOrder.verify(searchRepository).keywordSearchForUser(1L, "%a\\%b\\_%", 2L, 3L, 4L, 15);
        inOrder.verify(searchHistoryService).saveAsync(1L, "a%b_");
        verifyNoInteractions(embeddingService, tagService);
    }

    @Test
    void defaultHybridSearchRecordsHistoryBeforeEmbedding() {
        float[] values = {1.0f};
        when(embeddingService.embedSingleQueryText("abc")).thenReturn(new BaseVector(values));
        when(searchRepository.canUseAi(1L, null, null, null)).thenReturn(true);

        assertThat(searchService.searchForUser(1L, "abc", null, null, null, null, null, null)).isEmpty();

        InOrder inOrder = inOrder(searchHistoryService, embeddingService, searchRepository);
        inOrder.verify(searchHistoryService).saveAsync(1L, "abc");
        inOrder.verify(embeddingService).embedSingleQueryText("abc");
        inOrder.verify(searchRepository).exactSearchForUser(1L, "abc", null, null, null, 30);
        inOrder.verify(searchRepository).keywordSearchForUser(1L, "%abc%", null, null, null, 30);
        inOrder.verify(searchRepository).searchForUser(1L, null, null, null, values, 100, 0.65);
        inOrder.verify(searchRepository).autotagSearchForUser(1L, "abc", null, null, null, 30);
    }
}
