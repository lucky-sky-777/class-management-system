package com.mezon.classmanagement.backend.domain.document.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.IngestService;
import com.mezon.classmanagement.backend.infrastructure.validator.ValidFile;
import com.mezon.classmanagement.backend.domain.document.dto.request.DeleteDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.response.DocumentDetailBundleDto;
import com.mezon.classmanagement.backend.domain.document.dto.response.DocumentPreviewUrlResponseDto;
import com.mezon.classmanagement.backend.domain.document.dto.request.UpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentStorageProjection;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.documentaction.document_download.service.DocumentDownloadService;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.service.DocumentViewService;
import com.mezon.classmanagement.backend.infrastructure.document_metadata.projection.DocumentMetadataProjection;
import com.mezon.classmanagement.backend.infrastructure.document_metadata.service.DocumentMetadataService;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.projection.TagProjection;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import org.springframework.web.bind.annotation.RequestParam;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api")
@RestController
public class DocumentController {

	AuthService authService;
	JwtService jwtService;

	DocumentService documentService;
	DocumentViewService documentViewService;
	DocumentDownloadService documentDownloadService;
	DocumentMetadataService documentMetadataService;
	TagService tagService;
	IngestService ingestService;

	private void ensureFileCountPerRequest(List<MultipartFile> multipartFileList) {
		int lim = 2000;
		if (multipartFileList.size() > lim) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"Chỉ nhận tối đa " + lim + " file mỗi yêu cầu"
			);
		}
	}

	private void ensureFileSizePerRequest(List<MultipartFile> multipartFileList) {
		long totalFileSize = 0L;
		for (MultipartFile multipartFile : multipartFileList) {
			totalFileSize += multipartFile.getSize();
		}
		if (totalFileSize > 500L * 1024 * 1024) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"Chỉ nhận tối đa 500 MB mỗi yêu cầu"
			);
		}
	}

	/**
	 * Đăng tài liệu
	 *
	 * @param classId           ID lớp
	 * @param directoryId       ID thư mục
	 * @param multipartFileList Danh sách tài liệu muốn đăng
	 * @return {@code List<DTO>}
	 */
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@PostMapping(
			path = "/classes/{classId}/directories/{directoryId}/documents",
			consumes = MediaType.MULTIPART_FORM_DATA_VALUE
	)
	public ResponseDTO<List<DocumentDetailProjection>> upload(
			@PathVariable Long classId,
			@PathVariable Long directoryId,
			@RequestPart("files")
			List<@ValidFile MultipartFile> multipartFileList
	) {
		ensureFileCountPerRequest(multipartFileList);
		ensureFileSizePerRequest(multipartFileList);

		Authentication authentication = authService.getAuthentication();
		Long creatorUserId = jwtService.extractUserIdFromAuthentication(authentication);
		List<IngestRequest> ingestRequestList = new ArrayList<>();
		for (MultipartFile multipartFile : multipartFileList) {
			ingestRequestList.add(
					new IngestRequest(creatorUserId, classId, directoryId, multipartFile)
			);
		}
		ingestService.ingestMultiple(ingestRequestList);

		return ResponseDTO.ok("Đã tiếp nhận yêu cầu");
	}

	/**
	 * Tải tài liệu
	 *
	 * @param documentId ID tài liệu muốn tải
	 * @return {@code Blob}
	 */
	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping("/documents/{documentId}/download")
	public ResponseEntity<StreamingResponseBody> download(
			@PathVariable Long documentId
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		DocumentStorageProjection document = documentService.findStorageByIdOrThrow(documentId);

		StreamingResponseBody body = outputStream -> {
			try (InputStream inputStream =
						 documentService.openStream(clientUserId, document)) {
				inputStream.transferTo(outputStream);
			}
		};

		ContentDisposition disposition =
				ContentDisposition.attachment()
						.filename(
								document.getFileName(),
								StandardCharsets.UTF_8
						)
						.build();

		documentDownloadService.create(clientUserId, documentId);

		return ResponseEntity.ok()
				.contentType(MediaType.APPLICATION_OCTET_STREAM)
				.header(
						HttpHeaders.CONTENT_DISPOSITION,
						disposition.toString()
				)
				.body(body);
	}

	/**
	 * Xóa tài liệu
	 *
	 * @param classId     ID lớp
	 * @param directoryId ID thư mục
	 * @param request     {@code DTO}
	 * @return {@code Void}
	 */
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	@DeleteMapping("/classes/{classId}/directories/{directoryId}/documents")
	public ResponseDTO<Void> delete(
			@PathVariable Long classId,
			@PathVariable Long directoryId,
			@RequestBody DeleteDocumentRequestDto request
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		documentService.delete(clientUserId, classId, directoryId, request);

		return ResponseDTO.ok(
				"Delete document(s) successful"
		);
	}

	/**
	 * Cập nhật tiêu đề và mô tả tài liệu
	 *
	 * @param documentId ID tài liệu
	 * @param request    {@code DTO}
	 * @return {@code DTO}
	 */
	@PreAuthorize("@ClassSecurity.manageDocumentById(#documentId)")
	@PatchMapping("/documents/{documentId}")
	public ResponseDTO<DocumentDetailProjection> update(
			@PathVariable Long documentId,
			@RequestBody UpdateDocumentRequestDto request
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		DocumentDetailProjection response = documentService.update(clientUserId, documentId, request);

		return ResponseDTO.ok(
				"Update document successful",
				response
		);
	}

	/**
	 * Xóa một tài liệu
	 *
	 * @param documentId ID tài liệu
	 * @return {@code Void}
	 */
	@PreAuthorize("@ClassSecurity.manageDocumentById(#documentId)")
	@DeleteMapping("/documents/{documentId}")
	public ResponseDTO<Void> deleteById(
			@PathVariable Long documentId
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		documentService.deleteById(clientUserId, documentId);

		return ResponseDTO.ok(
				"Delete document successful"
		);
	}

	/**
	 * Lấy thông tin một tài liệu
	 *
	 * @param documentId - ID tài liệu muốn lấy thông tin
	 * @return {@code DTO}
	 */
	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping("/documents/{documentId}")
	public ResponseDTO<DocumentDetailProjection> get(
			@PathVariable Long documentId,
			@RequestParam(defaultValue = "true") boolean trackView
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		DocumentDetailProjection response = documentService.get(clientUserId, documentId);

		if (trackView) {
			documentViewService.create(clientUserId, documentId);
		}

		return ResponseDTO.ok(
				"Get document successful",
				response
		);
	}

	/**
	 * Composite endpoint returning document summary, metadata, and tags in one request
	 */
	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping("/documents/{documentId}/detail")
	public ResponseDTO<DocumentDetailBundleDto> getDetailBundle(
			@PathVariable Long documentId,
			@RequestParam(defaultValue = "false") boolean trackView
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		DocumentDetailProjection document = documentService.get(clientUserId, documentId);
		DocumentMetadataProjection metadata = documentMetadataService.getMetadata(documentId).orElse(null);
		List<TagProjection> tags = tagService.getTagsOfDocument(documentId);

		if (trackView) {
			documentViewService.create(clientUserId, documentId);
		}

		return ResponseDTO.ok(
				"Get document detail successful",
				new DocumentDetailBundleDto(document, metadata, tags)
		);
	}

	/**
	 * Lấy thông tin một danh sách tài liệu
	 *
	 * @param classId     ID lớp
	 * @param directoryId ID thư mục
	 * @return {@code List<DTO>}
	 */
	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
	@GetMapping("/classes/{classId}/directories/{directoryId}")
	public ResponseDTO<List<DocumentDetailProjection>> getList(
			@PathVariable Long classId,
			@PathVariable Long directoryId
	) {
		return getList_Refactor(directoryId);
	}

	@PreAuthorize("@ClassSecurity.canViewDirectory(#directoryId)")
	@GetMapping("/directories/{directoryId}")
	public ResponseDTO<List<DocumentDetailProjection>> getList_Refactor(
			@PathVariable Long directoryId
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		List<DocumentDetailProjection> responseList = documentService.getList(clientUserId, directoryId);

		return ResponseDTO.ok(
				"Get document list successful",
				responseList
		);
	}

	/**
	 * Đọc một tài liệu
	 *
	 * @param documentId ID tài liệu muốn đọc
	 * @return {@code Blob}
	 */
	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping("/documents/{documentId}/file")
	public ResponseEntity<StreamingResponseBody> readFile(
			@PathVariable Long documentId
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		DocumentStorageProjection document = documentService.findStorageByIdOrThrow(documentId);

		StreamingResponseBody body = outputStream -> {
			try (InputStream inputStream =
						 documentService.openStream(clientUserId, document)) {
				inputStream.transferTo(outputStream);
			}
		};

		ContentDisposition disposition =
				ContentDisposition.inline()
						.filename(
								document.getFileName(),
								StandardCharsets.UTF_8
						)
						.build();

		return ResponseEntity.ok()
				.contentType(
						MediaType.parseMediaType(FileUtils.detectMimeType(document.getFileExtension()))
				)
				.header(
						HttpHeaders.CONTENT_DISPOSITION,
						disposition.toString()
				)
				//.contentLength(file.size())
				.body(body);
	}

	/**
	 * Lấy URL xem trước tạm thời (Presigned URL) cho tài liệu
	 *
	 * @param documentId ID tài liệu muốn xem trước
	 * @return {@code DocumentPreviewUrlResponseDto}
	 */
	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping("/documents/{documentId}/preview-url")
	public ResponseDTO<DocumentPreviewUrlResponseDto> getPreviewUrl(
			@PathVariable Long documentId
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		DocumentPreviewUrlResponseDto response = documentService.getPreviewUrl(clientUserId, documentId);

		return ResponseDTO.ok(
				"Get document preview URL successful",
				response
		);
	}

}