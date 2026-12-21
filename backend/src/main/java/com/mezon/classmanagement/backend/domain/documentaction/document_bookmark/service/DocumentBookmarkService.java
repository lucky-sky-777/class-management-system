package com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.service;

import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.entity.DocumentBookmark;
import com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.repository.DocumentBookmarkRepository;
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
public class DocumentBookmarkService {

	DocumentBookmarkRepository documentBookmarkRepository;
	DocumentService documentService;

	@Transactional
	public void saveOrUnsave(
			Long clientUserId,
			Long documentId
	) {
		documentService.throwIfNotExistsById(documentId);

		documentService.throwIfNotIsPublicOrInAnyClassJoinedByUser(documentId, clientUserId);

		DocumentBookmark documentBookmark = findByDocumentAndCreatorOrNull(
				documentId, clientUserId
		);

		if (documentBookmark == null) {
			save(
					DocumentBookmark.builder()
							.document(Document.create(documentId))
							.creator(User.create(clientUserId))
							.build()
			);
		} else {
			delete(documentBookmark);
		}

	}

	@Transactional(readOnly = true)
	public List<DocumentActionProjection> getListByUser(Long clientUserId) {
		return documentBookmarkRepository
				.findAllByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	public List<DocumentDetailProjection> getBookmarkedDocumentsByUser(Long clientUserId) {
		return documentBookmarkRepository
				.findBookmarkedDocumentsByCreatorIdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	public List<DocumentActionProjection> getRawListByUser(Long clientUserId) {
		return documentBookmarkRepository
				.findAllByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	public List<DocumentActionWithEmbeddingProjection> getRawListWithEmbeddingByUser(Long clientUserId) {
		return documentBookmarkRepository
				.findAllWithEmbeddingByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	public List<DocumentActionProjection> getListByDocument(Long documentId) {
		return documentBookmarkRepository
				.findAllByDocument_IdAndClassIsPublic(documentId);
	}

	@Transactional
	public DocumentBookmark findByDocumentAndCreatorOrNull(
			Long documentId,
			Long creatorUserId
	) {
		return documentBookmarkRepository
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
	public DocumentBookmark save(DocumentBookmark documentBookmark) {
		return documentBookmarkRepository.save(documentBookmark);
	}

	@Transactional
	public void delete(DocumentBookmark documentBookmark) {
		documentBookmarkRepository.delete(documentBookmark);
	}

}