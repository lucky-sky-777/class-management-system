package com.mezon.classmanagement.backend.document;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.projection.RecentViewedDocumentProjection;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.repository.DocumentViewRepository;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.service.DocumentViewService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class DocumentViewServiceTest {

	private final DocumentViewRepository repository = mock(DocumentViewRepository.class);
	private final DocumentService documentService = mock(DocumentService.class);
	private final DocumentViewService service = new DocumentViewService(repository, documentService);

	@Test
	void getRecentDocumentsUsesDefaultLimitWhenNull() {
		List<RecentViewedDocumentProjection> expected = List.of();
		when(repository.findRecentDocumentsByCreatorId(7L, 6)).thenReturn(expected);

		List<RecentViewedDocumentProjection> actual = service.getRecentDocumentsByUser(7L, null);

		assertThat(actual).isSameAs(expected);
		verify(repository).findRecentDocumentsByCreatorId(7L, 6);
	}

	@Test
	void getRecentDocumentsDelegatesExplicitLimit() {
		List<RecentViewedDocumentProjection> expected = List.of();
		when(repository.findRecentDocumentsByCreatorId(7L, 10)).thenReturn(expected);

		List<RecentViewedDocumentProjection> actual = service.getRecentDocumentsByUser(7L, 10);

		assertThat(actual).isSameAs(expected);
		verify(repository).findRecentDocumentsByCreatorId(7L, 10);
	}

	@ParameterizedTest
	@ValueSource(ints = {-1, 0, 21, 100})
	void getRecentDocumentsRejectsOutOfRangeLimit(int limit) {
		assertThatThrownBy(() -> service.getRecentDocumentsByUser(7L, limit))
				.isInstanceOf(GlobalException.class)
				.extracting("code")
				.isEqualTo(GlobalException.Type.INVALID_REQUEST.getCode());

		verifyNoInteractions(repository);
	}
}
