package com.mezon.classmanagement.backend.domain.document.service;

import com.mezon.classmanagement.backend.common.security.TokenSecurity;
import com.mezon.classmanagement.backend.common.constant.DocumentMetadataKey;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.ClassExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.DirectoryExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.domain.aimodel.gemini.config.GeminiConfig;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.cmeans.dto.DocumentEmbeddingList;
import com.mezon.classmanagement.backend.domain.directory.document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain.document.dto.request.DeleteDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.request.InternalUpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.request.UpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.response.DocumentPreviewUrlResponseDto;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentEmbeddingProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentRecommendationProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentStorageProjection;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import dev.langchain4j.data.document.Metadata;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.prepost.PreAuthorize;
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

	private static final Duration PREVIEW_URL_DURATION = Duration.ofMinutes(15);

	ApplicationEventPublisher applicationEventPublisher;

	public record DocumentCreatedEvent(Long directoryId, Long documentId) {
	}

	DirectoryService directoryService;
	DocumentRepository documentRepository;
	DirectoryDocumentService directoryDocumentService;
	S3Service s3Service;
	ClassUserRepository classUserRepository;
	ClassRepository classRepository;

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
					DocumentExceptionMessage.PRIVATE_OR_MISSING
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

	private String buildDocumentS3Path(DocumentStorageProjection documentStorageProjection) {
		if (documentStorageProjection.getStoragePath() == null) {
			throw new GlobalException(GlobalException.Type.NOT_EXISTS, DocumentExceptionMessage.MISSING_STORAGE_PATH);
		}

		return documentStorageProjection.getStoragePath();
	}

	@Transactional
	public InputStream openStream(
			Long clientUserId,
			DocumentStorageProjection documentStorageProjection
	) {
		if (isPrivate(clientUserId, documentStorageProjection.getId())) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					CommonExceptionMessage.PERMISSION_DENIED
			);
		}

		return s3Service.getFile(buildDocumentS3Path(findStorageByIdOrThrow(documentStorageProjection.getId())));
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public DocumentPreviewUrlResponseDto getPreviewUrl(
			Long clientUserId,
			Long documentId
	) {
		DocumentStorageProjection documentStorageProjection = findStorageByIdOrThrow(documentId);

		if (isPrivate(clientUserId, documentStorageProjection.getId())) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					CommonExceptionMessage.PERMISSION_DENIED
			);
		}

		Duration duration = PREVIEW_URL_DURATION;
		String url = s3Service.generatePresignedGetUrl(buildDocumentS3Path(documentStorageProjection), duration, documentStorageProjection.getFileMime());

		return new DocumentPreviewUrlResponseDto(
				url,
				duration.toSeconds(),
				documentStorageProjection.getFileName(),
				documentStorageProjection.getFileExtension()
		);
	}

	@Transactional(readOnly = true)
	public DirectorySlugProjection findDirectoryByDocumentIdOrThrow(Long documentId) {
		return documentRepository
				.findDirectoryByDocumentId(documentId)
				.orElseThrow(() ->
						new GlobalException(
								GlobalException.Type.NOT_EXISTS,
								DirectoryExceptionMessage.DIRECTORY_NOT_EXISTS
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
								ClassExceptionMessage.CLASS_NOT_EXISTS
						)
				);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#creatorUserId) and @ClassSecurity.everyoneInClass(#classId)")
	public Document create(
			Long creatorUserId,
			Long classId,
			Long directoryId,
			Metadata metadata
	) {
		classRepository.findLockedById(classId);
		if (!ClassAccessPolicy.active(classUserRepository.findAccessByClazz_IdAndUser_Id(classId, creatorUserId).orElse(null))) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, DocumentExceptionMessage.ACCESS_DENIED);
		}
		var directory = directoryService.findByClassIdAndIdOrThrow(classId, directoryId);

		Document document = new Document();

		document.setKey(UUID.randomUUID().toString());
		document.setTitle(metadata.getString(DocumentMetadataKey.FILE_NAME));
		document.setFileName(metadata.getString(DocumentMetadataKey.FILE_NAME));
		document.setFileExtension(metadata.getString(DocumentMetadataKey.FILE_EXTENSION));
		document.setStoragePath(DocumentStorageHelper.buildClassDocumentPath(
				classId, directory.getSlug(), document.getKey(), document.getFileExtension()));
		document.setCreator(User.create(creatorUserId));
		document.setStatus(Document.Status.UPLOADING);

		Document responseDocument = save(document);

		applicationEventPublisher.publishEvent(
				new DocumentCreatedEvent(
						directoryId, responseDocument.getId()
				)
		);

		return responseDocument;
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and @ClassSecurity.everyoneInClass(#classId)")
	public void delete(
			Long clientUserId,
			Long classId,
			Long directoryId,
			DeleteDocumentRequestDto deleteDocumentRequestDto
	) {
		List<Long> documentIdList = requireDocumentIds(deleteDocumentRequestDto);

		classRepository.findLockedById(classId);
		directoryService.findAccessByClassIdAndIdOrThrow(classId, directoryId);

		if (classId == null || clientUserId == null) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, DocumentExceptionMessage.ACCESS_DENIED);
		}
		var access = classUserRepository.findAccessByClazz_IdAndUser_Id(classId, clientUserId)
				.filter(ClassAccessPolicy::active)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.PERMISSION_DENIED, DocumentExceptionMessage.ACCESS_DENIED));

		Set<Long> allowedDocumentIds;
		if (ClassAccessPolicy.isAdmin(access)) {
			allowedDocumentIds = new HashSet<>(directoryDocumentService.getDocumentIdListByDirectoryId(directoryId));
		} else if (ClassAccessPolicy.grants(access, ClassPermission.MANAGE_DOCUMENT)) {
			allowedDocumentIds = DocumentAccessHelper.findDelegatedManageableDocumentIds(
					classUserRepository, classRepository, documentRepository, access, clientUserId, classId, directoryId, documentIdList);
		} else {
			allowedDocumentIds = new HashSet<>(
					documentRepository.getDocumentIdListByCreatorAndClassAndDirectory(
							clientUserId,
							classId,
							directoryId
					)
			);
		}
		if (!allowedDocumentIds.containsAll(documentIdList)) {
			List<Long> invalidDocumentIdList = new ArrayList<>(documentIdList);
			invalidDocumentIdList.removeAll(allowedDocumentIds);

			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					DocumentExceptionMessage.DELETE_DENIED.formatted(DocumentAccessHelper.formatIdList(invalidDocumentIdList))
			);
		}

		// The database trigger enqueues each immutable S3 key in this transaction.
		documentRepository.deleteAllByIdInBatch(documentIdList);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public DocumentDetailProjection update(
			Long clientUserId,
			Long documentId,
			UpdateDocumentRequestDto updateDocumentRequestDto
	) {
		validateUpdate(updateDocumentRequestDto);

		Long classId = findClassByDocumentIdOrThrow(documentId).getId();
		classRepository.findLockedById(classId);
		Document document = findByIdOrThrow(documentId);
		ensureCanManageDocument(clientUserId, document, classId);

		throwIfNotIsPublicOrInAnyClassJoinedByUser(documentId, clientUserId);
		applyUpdate(document, updateDocumentRequestDto);

		documentRepository.saveAndFlush(document);

		return findByIdOrThrow(clientUserId, documentId);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public void deleteById(
			Long clientUserId,
			Long documentId
	) {
		Long classId = findClassByDocumentIdOrThrow(documentId).getId();
		classRepository.findLockedById(classId);
		Document document = findByIdOrThrow(documentId);
		ensureCanManageDocument(clientUserId, document, classId);

		documentRepository.delete(document);
		documentRepository.flush();

	}

	private List<Long> requireDocumentIds(DeleteDocumentRequestDto deleteDocumentRequestDto) {
		List<Long> documentIdList = deleteDocumentRequestDto == null || deleteDocumentRequestDto.getDocumentIdList() == null
				? List.of()
				: deleteDocumentRequestDto.getDocumentIdList().stream()
						.filter(Objects::nonNull)
						.distinct()
						.toList();
		if (documentIdList.isEmpty()) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					DocumentExceptionMessage.EMPTY_DELETE_LIST
			);
		}

		return documentIdList;
	}

	private void validateUpdate(UpdateDocumentRequestDto updateDocumentRequestDto) {
		if (updateDocumentRequestDto == null || (updateDocumentRequestDto.getTitle() == null && updateDocumentRequestDto.getDescription() == null)) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					DocumentExceptionMessage.INVALID_REQUEST
			);
		}

		if (updateDocumentRequestDto.getTitle() != null && updateDocumentRequestDto.getTitle().isBlank()) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					DocumentExceptionMessage.BLANK_TITLE
			);
		}
	}

	private void applyUpdate(Document document, UpdateDocumentRequestDto updateDocumentRequestDto) {
		if (updateDocumentRequestDto.getTitle() != null) {
			document.setTitle(updateDocumentRequestDto.getTitle().trim());
		}

		if (updateDocumentRequestDto.getDescription() != null) {
			String normalizedDescription = updateDocumentRequestDto.getDescription().isBlank()
					? null
					: updateDocumentRequestDto.getDescription().trim();
			document.setDescription(normalizedDescription);
		}
	}

	private void ensureCanManageDocument(
			Long clientUserId,
			Document document,
			Long classId
	) {
		DocumentAccessHelper.ensureCanManageDocument(classUserRepository, classRepository, clientUserId, document, classId);
	}

	@Transactional
	public void updateInternal(
			Long id,
			InternalUpdateDocumentRequestDto internalUpdateDocumentRequestDto
	) {
		Document document = findByIdOrThrow(id);

		if (internalUpdateDocumentRequestDto.getEmbedding() != null) {
			document.setEmbedding(internalUpdateDocumentRequestDto.getEmbedding());
		}
		if (internalUpdateDocumentRequestDto.getStatus() != null) {
			document.setStatus(internalUpdateDocumentRequestDto.getStatus());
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
						DocumentExceptionMessage.DOCUMENT_NOT_EXISTS
				)
		);
	}

	@Transactional(readOnly = true)
	public DocumentStorageProjection findStorageByIdOrThrow(Long id) {
		return documentRepository.findStorageById(id).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						DocumentExceptionMessage.DOCUMENT_NOT_EXISTS
				)
		);
	}

	@Transactional
	public DocumentEmbeddingList getEmbeddingList() {
		List<DocumentEmbeddingProjection> documentList = getAllByUploaded();

		if (documentList.isEmpty()) {
			throw new IllegalStateException(DocumentExceptionMessage.NO_TRAINING_DOCUMENTS);
		}

		List<Long> idList = new ArrayList<>();
		List<float[]> embeddingList = new ArrayList<>();

		for (DocumentEmbeddingProjection documentEmbeddingProjection : documentList) {
			if (documentEmbeddingProjection.getEmbedding() == null || documentEmbeddingProjection.getEmbedding().getValues() == null) {
				throw new IllegalStateException(
						DocumentExceptionMessage.MISSING_EMBEDDING.formatted(documentEmbeddingProjection.getId())
				);
			}

			float[] embedding = documentEmbeddingProjection.getEmbedding().getValues();

			if (embedding.length != GeminiConfig.Embedding.DIMENSION) {
				throw new IllegalStateException(
						DocumentExceptionMessage.INVALID_EMBEDDING_DIMENSION.formatted(documentEmbeddingProjection.getId())
				);
			}

			idList.add(documentEmbeddingProjection.getId());
			embeddingList.add(embedding);
		}

		return new DocumentEmbeddingList(idList, embeddingList);
	}

	@Transactional(readOnly = true)
	public List<DocumentEmbeddingProjection> getAllByUploaded() {
		return documentRepository.findAllByStatus(Document.Status.UPLOADED);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public DocumentDetailProjection get(
			Long clientUserId,
			Long documentId
	) {
		if (isPrivate(clientUserId, documentId)) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					CommonExceptionMessage.PERMISSION_DENIED
			);
		}

		return findByIdOrThrow(clientUserId, documentId);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and @ClassSecurity.canViewDirectory(#directoryId)")
	public List<DocumentDetailProjection> getList(
			Long clientUserId,
			Long directoryId
	) {
		List<DocumentDetailProjection> documentList = documentRepository.findByDirectoryId(clientUserId, directoryId);

		var result = new ArrayList<>(documentList);
		result.addAll(documentRepository.pending(directoryId, clientUserId));
		return result;
	}

	@Transactional(readOnly = true)
	public Document findByIdOrThrow(Long id) {
		return documentRepository.findById(id).orElseThrow(() ->
				new GlobalException(
						GlobalException.Type.NOT_EXISTS,
						DocumentExceptionMessage.DOCUMENT_NOT_EXISTS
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
						DocumentExceptionMessage.DOCUMENT_NOT_EXISTS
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
					DocumentExceptionMessage.DOCUMENT_NOT_EXISTS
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

	@PreAuthorize("@ClassSecurity.canViewDocument(#id)")
	public String previewText(Long id) {
		var chunks = documentRepository.previewText(id, TokenSecurity.requireActor());
		if (chunks.isEmpty()) throw new GlobalException(GlobalException.Type.NOT_EXISTS);
		return String.join("\n\n", chunks);
	}
}
