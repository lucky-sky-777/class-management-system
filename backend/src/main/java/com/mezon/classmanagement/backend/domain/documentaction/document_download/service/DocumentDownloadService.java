package com.mezon.classmanagement.backend.domain.documentaction.document_download.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.documentaction.document_download.entity.DocumentDownload;
import com.mezon.classmanagement.backend.domain.documentaction.document_download.repository.DocumentDownloadRepository;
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
public class DocumentDownloadService {

	DocumentDownloadRepository documentDownloadRepository;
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
				DocumentDownload.builder()
						.document(Document.create(documentId))
						.creator(User.create(clientUserId))
						.build()
		);

	}

	@Transactional(readOnly = true)
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public List<DocumentActionProjection> getListByUser(Long clientUserId) {
		return documentDownloadRepository
				.findAllByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	public List<DocumentActionProjection> getRawListByUser(Long clientUserId) {
		return documentDownloadRepository
				.findAllByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	public List<DocumentActionWithEmbeddingProjection> getRawListWithEmbeddingByUser(Long clientUserId) {
		return documentDownloadRepository
				.findAllWithEmbeddingByCreator_IdOrderByCreatedAtDesc(clientUserId);
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	public List<DocumentActionProjection> getListByDocument(Long documentId) {
		return documentDownloadRepository
				.findAllByDocument_IdAndClassIsPublic(documentId);
	}

	@Transactional
	public DocumentDownload findByDocumentAndCreatorOrNull(
			Long documentId,
			Long creatorUserId
	) {
		return documentDownloadRepository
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
	public DocumentDownload save(DocumentDownload documentDownload) {
		return documentDownloadRepository.save(documentDownload);
	}

	@Transactional
	public void delete(DocumentDownload documentDownload) {
		documentDownloadRepository.delete(documentDownload);
	}

}