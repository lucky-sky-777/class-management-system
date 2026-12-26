package com.mezon.classmanagement.backend.domain.documentaction.document_view.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.entity.DocumentView;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.projection.RecentViewedDocumentProjection;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.repository.DocumentViewRepository;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionProjection;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionWithEmbeddingProjection;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class DocumentViewService {

	private static final int DEFAULT_RECENT_LIMIT = 6;
	private static final int MAX_RECENT_LIMIT = 20;

	DocumentViewRepository documentViewRepository;
	DocumentService documentService;

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and @ClassSecurity.canViewDocument(#documentId)")
	public void create(
			Long clientUserId,
			Long documentId
	) {
		documentService.throwIfNotExistsById(documentId);

		documentService.throwIfNotIsPublicOrInAnyClassJoinedByUser(documentId, clientUserId);

		save(
				DocumentView.builder()
						.document(Document.create(documentId))
						.creator(User.create(clientUserId))
						.build()
		);

	}

	@Transactional(readOnly = true)
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public List<DocumentActionProjection> getListByUser(Long clientUserId) {
		return documentViewRepository
				.findAllByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public List<RecentViewedDocumentProjection> getRecentDocumentsByUser(Long clientUserId, Integer limit) {
		int size = (limit == null) ? DEFAULT_RECENT_LIMIT : limit;
		if (size < 1 || size > MAX_RECENT_LIMIT) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					DocumentExceptionMessage.INVALID_LIMIT.formatted(MAX_RECENT_LIMIT)
			);
		}
		return documentViewRepository.findRecentDocumentsByCreatorId(clientUserId, size);
	}

	@Transactional(readOnly = true)
	public List<DocumentActionProjection> getRawListByUser(Long clientUserId) {
		return documentViewRepository
				.findAllByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	public List<DocumentActionWithEmbeddingProjection> getRawListWithEmbeddingByUser(Long clientUserId) {
		return documentViewRepository
				.findAllWithEmbeddingByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	public List<DocumentActionProjection> getListByDocument(Long documentId) {
		return documentViewRepository
				.findAllByDocument_IdAndClassIsPublic(documentId);
	}

	@Transactional
	public DocumentView findByDocumentAndCreatorOrNull(
			Long documentId,
			Long creatorUserId
	) {
		return documentViewRepository
				.findByDocument_IdAndCreator_Id(
						documentId,
						creatorUserId
				)
				.orElseGet(() -> null
//						DocumentDownload.builder()
//								.document(Document.create(documentId))
//								.creator(User.create(creatorUserId))
//								.build()
				);
	}

	@Transactional
	public DocumentView save(DocumentView documentView) {
		return documentViewRepository.save(documentView);
	}

	@Transactional
	public void delete(DocumentView documentView) {
		documentViewRepository.delete(documentView);
	}

}