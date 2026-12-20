package com.mezon.classmanagement.backend.domain_document.main.document.service;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exeption.entity.GlobalException;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.config.s3.S3Config;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain_document.component.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.domain_document.component.s3.service.S3Service;
import com.mezon.classmanagement.backend.domain_document.main.ai_model.config.gemini.GeminiConfig;
import com.mezon.classmanagement.backend.domain_document.main.c_means.dto.DocumentEmbeddingList;
import com.mezon.classmanagement.backend.domain_document.main.directory.projection.DirectoryAccessProjection;
import com.mezon.classmanagement.backend.domain_document.main.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain_document.main.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain_document.main.directory_document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain_document.main.document.dto.request.DeleteDocumentRequestDto;
import com.mezon.classmanagement.backend.domain_document.main.document.dto.request.InternalUpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain_document.main.document.dto.response.DocumentPreviewUrlResponseDto;
import com.mezon.classmanagement.backend.domain_document.main.document.dto.request.UpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain_document.main.document.entity.Document;
import com.mezon.classmanagement.backend.domain_document.main.document.mapper.DocumentMapper;
import com.mezon.classmanagement.backend.domain_document.main.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain_document.main.document.projection.DocumentEmbeddingProjection;
import com.mezon.classmanagement.backend.domain_document.main.document.projection.DocumentRecommendationProjection;
import com.mezon.classmanagement.backend.domain_document.main.document.projection.DocumentStorageProjection;
import com.mezon.classmanagement.backend.domain_document.main.document.repository.DocumentRepository;
import dev.langchain4j.data.document.Metadata;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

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

	@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
	@RequiredArgsConstructor
	@Component
	public static class DirectoryEventListener {

		DirectoryDocumentService directoryDocumentService;

		@TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
		public void handleDirectoryCreated(DocumentCreatedEvent event) {
			directoryDocumentService.create(event.directoryId(), event.documentId());
		}

	}

	DirectoryService directoryService;
	EmbeddingService embeddingService;
	DocumentRepository documentRepository;
	DirectoryDocumentService directoryDocumentService;
	DocumentMapper documentMapper;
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
		IdProjection clazz = findClassByDocumentIdOrThrow(document.getId());
		DirectorySlugProjection directory = findDirectoryByDocumentIdOrThrow(document.getId());

		return FileUtils.buildPath(
				S3Config.Directory.UPLOAD_CLASS,
				String.valueOf(clazz.getId()),
				directory.getSlug(),
				document.getKey() + "." + document.getFileExtension()
		);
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
			Long directoryId,
			Metadata metadata
	) {
		directoryService.throwIfNotExistsById(directoryId);

		Document newDocument = new Document();

		newDocument.setKey(UUID.randomUUID().toString());
		newDocument.setTitle(metadata.getString("fileName"));
		newDocument.setFileName(metadata.getString("fileName"));
		newDocument.setFileExtension(metadata.getString("fileExtension"));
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

		DirectoryAccessProjection directory = directoryService.findAccessByClassIdAndIdOrThrow(classId, directoryId);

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

			int index = 0;

			StringBuilder sb = new StringBuilder();
			sb.append("[");
			for (Long id : invalidDocumentIdList) {
				if (index++ == 0) {
					sb.append(id);
				} else {
					sb.append(", ").append(id);
				}
			}
			sb.append("]");

			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					"Bạn không có quyền xóa các file với các ID sau: " + sb
			);
		}

		List<DocumentStorageProjection> documentList = documentRepository.findStorageByIdIn(documentIdList);

		documentRepository.deleteAllByIdInBatch(documentIdList);

		for (DocumentStorageProjection document : documentList) {
			if (document.getKey() != null) {
				s3Service.deleteClassFile(
						classId,
						directory.getSlug(),
						document.getKey() + "." + document.getFileExtension()
				);
			}
		}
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
		DirectorySlugProjection directory = documentRepository.findDirectoryByDocumentId(documentId).orElse(null);
		Long classId = clazz != null ? clazz.getId() : null;

		ensureCanManageDocument(clientUserId, document, classId);

		documentRepository.delete(document);
		documentRepository.flush();

		if (clazz != null && directory != null && document.getKey() != null) {
			s3Service.deleteClassFile(
					clazz.getId(),
					directory.getSlug(),
					document.getKey() + "." + document.getFileExtension()
			);
		}
	}

	private boolean hasManageDocumentPermission(
			Long clientUserId,
			Long classId
	) {
		return classId != null && classUserRepository.findAccessByClazz_IdAndUser_Id(classId, clientUserId)
				.map(cu -> ClassRole.CLASS_ADMIN == cu.getRole()
						|| (cu.getPermissions() != null && cu.getPermissions().contains(ClassPermission.MANAGE_DOCUMENT)))
				.orElse(false);
	}

	private void ensureCanManageDocument(
			Long clientUserId,
			Document document,
			Long classId
	) {
		boolean isCreator = document.getCreator() != null
				&& document.getCreator().getId().equals(clientUserId);
		if (isCreator) {
			return;
		}

		if (!hasManageDocumentPermission(clientUserId, classId)) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					"Bạn không có quyền thao tác với tài liệu này"
			);
		}
	}

	@Transactional
	public void updateInternal(
			Long id,
			InternalUpdateDocumentRequestDto request
	) {
		Document currentDocument = findByIdOrThrow(id);

		documentMapper.updateDocumentFromRequestDto(request, currentDocument);

		try {
			currentDocument.setEmbedding(
					request.getEmbedding()
			);
		} catch (Exception e) {
			throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, e.getMessage());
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

//	@Transactional
//	public List<DocumentResponseDto> findTopPublicDocumentInClusterList(
//			List<Long> clusterIdList,
//			int limit
//	) {
//		return documentMapper.toDocumentResponseDtoList(
//				documentRepository.findAllByClusterIdInAndPublicClass(
//						clusterIdList, PageRequest.of(0, limit))
//		);
//	}

}