package com.mezon.classmanagement.backend.domain.document.service;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import com.mezon.classmanagement.backend.domain.aimodel.gemini.config.GeminiConfig;
import com.mezon.classmanagement.backend.domain.cmeans.dto.DocumentEmbeddingList;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain.directory.document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain.document.dto.request.DeleteDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.request.InternalUpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.response.DocumentPreviewUrlResponseDto;
import com.mezon.classmanagement.backend.domain.document.dto.request.UpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentEmbeddingProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentRecommendationProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentStorageProjection;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import dev.langchain4j.data.document.Metadata;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class DocumentService {

	ApplicationEventPublisher applicationEventPublisher;

	public record DocumentCreatedEvent(Long directoryId, Long documentId) {
	}

	DirectoryService directoryService;
	DocumentRepository documentRepository;
	DirectoryDocumentService directoryDocumentService;
	S3Service s3Service;
	ClassUserRepository classUserRepository;

	@Transactional
	public boolean isPublicOrInAnyClassJoinedByUser(
			Long userId,
			Long documentId
	) {
		return documentRepository.isPublicOrInAnyClassJoinedByUser(documentId, userId);
	}

	@Transactional(readOnly = true)
	public boolean isPrivate(
			Long userId,
			Long documentId
	) {
		return !isPublicOrInAnyClassJoinedByUser(userId, documentId);
	}

	@Transactional(readOnly = true)
	public void throwIfNotIsPublicOrInAnyClassJoinedByUser(
			Long documentId,
			Long userId
	) {
		if (isPrivate(userId, documentId)) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					"Đây là tài liệu riêng tư hoặc không tồn tại"
			);
		}
	}

	@Transactional(readOnly = true)
	public List<DocumentRecommendationProjection> findAllByEmbeddingCompare(
			Long userId,
			float[] embedding,
			int limit
	) {
		return documentRepository
				.findAllByEmbeddingCompare(userId, embedding, limit);
	}

	private String buildDocumentS3Path(DocumentStorageProjection document) {
		if (document.getStoragePath() == null) {
			throw new GlobalException(GlobalException.Type.NOT_EXISTS, "Document storage path missing");
		}
		return document.getStoragePath();
	}

	@Transactional
	public InputStream openStream(
			Long clientUserId,
			DocumentStorageProjection document
	) {
		if (isPrivate(clientUserId, document.getId())) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					"Permission denied"
			);
		}

		return s3Service.getFile(buildDocumentS3Path(document));
	}

	@Transactional(readOnly = true)
	public DocumentPreviewUrlResponseDto getPreviewUrl(
			Long clientUserId,
			Long documentId
	) {
		DocumentStorageProjection document = findStorageByIdOrThrow(documentId);

		if (isPrivate(clientUserId, document.getId())) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					"Permission denied"
			);
		}

		Duration duration = Duration.ofMinutes(15);
		String url = s3Service.generatePresignedGetUrl(buildDocumentS3Path(document), duration);

		return new DocumentPreviewUrlResponseDto(
				url,
				duration.toSeconds(),
				document.getFileName(),
				document.getFileExtension()
		);
	}

	@Transactional(readOnly = true)
	public DirectorySlugProjection findDirectoryByDocumentIdOrThrow(Long documentId) {
		return documentRepository
				.findDirectoryByDocumentId(documentId)
				.orElseThrow(() ->
						new GlobalException(
								GlobalException.Type.NOT_EXISTS,
								"Directory not exists"
						)
				);
	}

	@Transactional(readOnly = true)
	public IdProjection findClassByDocumentIdOrThrow(Long documentId) {
		return documentRepository
				.findClassByDocumentId(documentId)
				.orElseThrow(() ->
						new GlobalException(
								GlobalException.Type.NOT_EXISTS,
								"Class not exists"
						)
				);
	}

	@Transactional
	public Document create(
			Long creatorUserId,
			Long classId,
			Long directoryId,
			Metadata metadata
	) {
		var directory = directoryService.findByClassIdAndIdOrThrow(classId, directoryId);

		Document newDocument = new Document();

		newDocument.setKey(UUID.randomUUID().toString());
		newDocument.setTitle(metadata.getString("fileName"));
		newDocument.setFileName(metadata.getString("fileName"));
		newDocument.setFileExtension(metadata.getString("fileExtension"));
		newDocument.setStoragePath(DocumentStorageHelper.buildClassDocumentPath(
				classId, directory.getSlug(), newDocument.getKey(), newDocument.getFileExtension()));
		newDocument.setCreator(User.create(creatorUserId));
		newDocument.setStatus(Document.Status.UPLOADING);

		Document responseDocument = save(newDocument);

		applicationEventPublisher.publishEvent(
				new DocumentCreatedEvent(
						directoryId, responseDocument.getId()
				)
		);

		return responseDocument;
	}

	@Transactional
	public void delete(
			Long clientUserId,
			Long classId,
			Long directoryId,
			DeleteDocumentRequestDto request
	) {
		List<Long> documentIdList = request == null || request.getDocumentIdList() == null
				? List.of()
				: request.getDocumentIdList().stream()
						.filter(Objects::nonNull)
						.distinct()
						.toList();
		if (documentIdList.isEmpty()) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"Danh sách tài liệu cần xóa không được để trống"
			);
		}

		directoryService.findAccessByClassIdAndIdOrThrow(classId, directoryId);

		Set<Long> allowedDocumentIds = hasManageDocumentPermission(clientUserId, classId)
				? new HashSet<>(directoryDocumentService.getDocumentIdListByDirectoryId(directoryId))
				: new HashSet<>(
						documentRepository.getDocumentIdListByCreatorAndClassAndDirectory(
								clientUserId,
								classId,
								directoryId
						)
				);
		if (!allowedDocumentIds.containsAll(documentIdList)) {
			List<Long> invalidDocumentIdList = new ArrayList<>(documentIdList);
			invalidDocumentIdList.removeAll(allowedDocumentIds);

			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					"Bạn không có quyền xóa các file với các ID sau: "
							+ DocumentAccessHelper.formatIdList(invalidDocumentIdList)
			);
		}

		// The database trigger enqueues each immutable S3 key in this transaction.
		documentRepository.deleteAllByIdInBatch(documentIdList);
	}

	@Transactional
	public DocumentDetailProjection update(
			Long clientUserId,
			Long documentId,
			UpdateDocumentRequestDto request
	) {
		if (request == null || (request.getTitle() == null && request.getDescription() == null)) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"Yêu cầu không hợp lệ"
			);
		}

		if (request.getTitle() != null && request.getTitle().isBlank()) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"Tiêu đề tài liệu không được để trống"
			);
		}

		Document document = findByIdOrThrow(documentId);
		Long classId = documentRepository.findClassByDocumentId(documentId)
				.map(IdProjection::getId)
				.orElse(null);

		ensureCanManageDocument(clientUserId, document, classId);

		if (request.getTitle() != null) {
			document.setTitle(request.getTitle().trim());
		}

		if (request.getDescription() != null) {
			String normalizedDescription = request.getDescription().isBlank()
					? null
					: request.getDescription().trim();
			document.setDescription(normalizedDescription);
		}

		documentRepository.saveAndFlush(document);

		return findByIdOrThrow(clientUserId, documentId);
	}

	@Transactional
	public void deleteById(
			Long clientUserId,
			Long documentId
	) {
		Document document = findByIdOrThrow(documentId);
		IdProjection clazz = documentRepository.findClassByDocumentId(documentId).orElse(null);
		Long classId = clazz != null ? clazz.getId() : null;

		ensureCanManageDocument(clientUserId, document, classId);

		documentRepository.delete(document);
		documentRepository.flush();

	}

	private boolean hasManageDocumentPermission(
			Long clientUserId,
			Long classId
	) {
		return DocumentAccessHelper.hasManageDocumentPermission(classUserRepository, clientUserId, classId);
	}

	private void ensureCanManageDocument(
			Long clientUserId,
			Document document,
			Long classId
	) {
		DocumentAccessHelper.ensureCanManageDocument(classUserRepository, clientUserId, document, classId);
	}

	@Transactional
	public void updateInternal(
			Long id,
			InternalUpdateDocumentRequestDto request
	) {
		Document currentDocument = findByIdOrThrow(id);

		if (request.getEmbedding() != null) {
			currentDocument.setEmbedding(request.getEmbedding());
		}
		if (request.getStatus() != null) {
			currentDocument.setStatus(request.getStatus());
		}
	}

	@Transactional
	public Document save(Document document) {
		return documentRepository.saveAndFlush(document);
	}

	@Transactional
	public void delete(Document document) {
		documentRepository.delete(document);
	}

	@Transactional(readOnly = true)
	public DocumentStorageProjection findByKeyOrThrow(String key) {
		return documentRepository.findByKey(key).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						"Document not exists"
				)
		);
	}

	@Transactional(readOnly = true)
	public DocumentStorageProjection findStorageByIdOrThrow(Long id) {
		return documentRepository.findStorageById(id).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						"Document not exists"
				)
		);
	}

	@Transactional
	public DocumentEmbeddingList getEmbeddingList() {
		List<DocumentEmbeddingProjection> documentList = getAllByUploaded();

		if (documentList.isEmpty()) {
			throw new IllegalStateException("Không có tài liệu để huấn luyện");
		}

		List<Long> idList = new ArrayList<>();
		List<float[]> embeddingList = new ArrayList<>();

		for (DocumentEmbeddingProjection document : documentList) {
			if (document.getEmbedding() == null || document.getEmbedding().getValues() == null) {
				throw new IllegalStateException(
						"Tài liệu chưa có embedding: " + document.getId()
				);
			}

			float[] embedding = document.getEmbedding().getValues();

			if (embedding.length != GeminiConfig.Embedding.DIMENSION) {
				throw new IllegalStateException(
						"Embedding không đúng 1536 chiều, documentId: "
								+ document.getId()
				);
			}

			idList.add(document.getId());
			embeddingList.add(embedding);
		}

		return new DocumentEmbeddingList(idList, embeddingList);
	}

	@Transactional(readOnly = true)
	public List<DocumentEmbeddingProjection> getAllByUploaded() {
		return documentRepository.findAllByStatus(Document.Status.UPLOADED);
	}

	@Transactional
	public DocumentDetailProjection get(
			Long clientUserId,
			Long documentId
	) {
		if (isPrivate(clientUserId, documentId)) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					"Permission denied"
			);
		}

		return findByIdOrThrow(clientUserId, documentId);
	}

	@Transactional
	public List<DocumentDetailProjection> getList(
			Long clientUserId,
			Long directoryId
	) {
		List<DocumentDetailProjection> documentList = documentRepository.findByDirectoryId(clientUserId, directoryId);

		return documentList;
	}

	@Transactional(readOnly = true)
	public Document findByIdOrThrow(Long id) {
		return documentRepository.findById(id).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						"Document not exists"
				)
		);
	}

	@Transactional(readOnly = true)
	public DocumentDetailProjection findByIdOrThrow(
			Long clientUserId,
			Long id
	) {
		return documentRepository.getById(id, clientUserId).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						"Document not exists"
				)
		);
	}

	@Transactional(readOnly = true)
	public boolean existsById(Long id) {
		return documentRepository.existsById(id);
	}

	@Transactional(readOnly = true)
	public void throwIfNotExistsById(Long id) {
		if (!existsById(id)) {
			throw new GlobalException(
					GlobalException.Type.NOT_EXISTS,
					"Document not exists"
			);
		}
	}

	@Transactional
	public List<DocumentRecommendationProjection> findTopPublicDocumentInClusterIndexByModelId(
			Long userId,
			Integer clusterIndex,
			Long modelId,
			int limit
	) {
		return documentRepository.findAllInClusterIndexByModelIdAndPublicClass_native(userId, clusterIndex, modelId, PageRequest.of(0, limit));
	}

}