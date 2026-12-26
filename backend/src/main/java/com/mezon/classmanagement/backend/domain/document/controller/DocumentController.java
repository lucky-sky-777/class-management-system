package com.mezon.classmanagement.backend.domain.document.controller;

import jakarta.servlet.http.HttpServletResponse;
import java.util.Set;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.document.dto.request.DeleteDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.request.UpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.response.DocumentPreviewUrlResponseDto;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentStorageProjection;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.documentaction.document_download.service.DocumentDownloadService;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.service.DocumentViewService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.DocumentOutbox;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.IngestService.UploadResult;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.IngestService;
import com.mezon.classmanagement.backend.infrastructure.validator.ValidFile;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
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
	IngestService ingestService;
	DocumentOutbox documentOutbox;

	private static final int MAX_FILES_PER_UPLOAD = 20;
	private static final long MAX_UPLOAD_BYTES = 500L * 1024 * 1024;

	private void ensureFileSizePerRequest(List<MultipartFile> multipartFileList) {
		long totalFileSize = 0L;
		for (MultipartFile multipartFile : multipartFileList) {
			totalFileSize += multipartFile.getSize();
		}
		if (totalFileSize > MAX_UPLOAD_BYTES) {
			throw new GlobalException(
					GlobalException.Type.TOO_LARGE,
					DocumentExceptionMessage.UPLOAD_TOO_LARGE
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
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId) and @ClassSecurity.directoryInClass(#classId, #directoryId)")
	@PostMapping(
			path = "/classes/{classId}/directories/{directoryId}/documents",
			consumes = MediaType.MULTIPART_FORM_DATA_VALUE
	)
	public ResponseEntity<ResponseDTO<List<UploadResult>>> upload(
			@PathVariable Long classId,
			@PathVariable Long directoryId,
			@RequestPart("files") @Size(min = 1, max = MAX_FILES_PER_UPLOAD)
			List<@ValidFile(maxSize = 100L * 1024 * 1024) MultipartFile> multipartFileList
	) {
		ensureFileSizePerRequest(multipartFileList);

		Authentication authentication = authService.getAuthentication();
		Long creatorUserId = jwtService.extractUserIdFromAuthentication(authentication);
		List<IngestRequest> ingestRequestList = new ArrayList<>();
		for (MultipartFile multipartFile : multipartFileList) {
			ingestRequestList.add(
					new IngestRequest(creatorUserId, classId, directoryId, multipartFile)
			);
		}
		List<UploadResult> results = ingestService.ingestMultiple(ingestRequestList);
		return buildUploadResponse(results);
	}

	@PreAuthorize("@ClassSecurity.manageDocumentById(#documentId)")
	@PostMapping("/documents/{documentId}/retry")
	public ResponseEntity<ResponseDTO<Void>> retry(@PathVariable Long documentId) {
		documentOutbox.retry(documentId);
		return ResponseEntity.accepted().body(ResponseDTO.<Void>builder()
				.success(true).code(HttpStatus.ACCEPTED.value())
				.message("Đã tiếp nhận yêu cầu thử lại.").build());
	}

	private ResponseEntity<ResponseDTO<List<UploadResult>>> buildUploadResponse(List<UploadResult> results) {
		long accepted = results.stream().filter(UploadResult::accepted).count();
		int status = accepted == 0 ? HttpStatus.SERVICE_UNAVAILABLE.value()
				: accepted == results.size() ? HttpStatus.ACCEPTED.value() : HttpStatus.MULTI_STATUS.value();

		return ResponseEntity.status(status).body(ResponseDTO.<List<UploadResult>>builder()
				.success(accepted > 0)
				.code(status)
				.message("Đã tiếp nhận " + accepted + "/" + results.size() + " tệp")
				.data(results)
				.build());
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

		DocumentStorageProjection documentStorageProjection = documentService.findStorageByIdOrThrow(documentId);

		StreamingResponseBody streamingResponseBody = outputStream -> {
			try (InputStream inputStream =
						 documentService.openStream(clientUserId, documentStorageProjection)) {
				inputStream.transferTo(outputStream);
				outputStream.flush();
			}
			documentDownloadService.create(clientUserId, documentId);
		};

		ContentDisposition contentDisposition =
				ContentDisposition.attachment()
						.filename(
								documentStorageProjection.getFileName(),
								StandardCharsets.UTF_8
						)
						.build();

		return ResponseEntity.ok()
				.contentType(MediaType.APPLICATION_OCTET_STREAM)
				.header(
						HttpHeaders.CONTENT_DISPOSITION,
						contentDisposition.toString()
				)
				.body(streamingResponseBody);
	}

	/**
	 * Xóa tài liệu
	 *
	 * @param classId     ID lớp
	 * @param directoryId ID thư mục
	 * @param request     {@code DTO}
	 * @return {@code Void}
	 */
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId) and @ClassSecurity.directoryInClass(#classId, #directoryId)")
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

		DocumentDetailProjection documentDetailProjection = documentService.update(clientUserId, documentId, request);

		return ResponseDTO.ok(
				"Update document successful",
				documentDetailProjection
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
			@PathVariable Long documentId
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		documentViewService.create(clientUserId, documentId);
		DocumentDetailProjection documentDetailProjection = documentService.get(clientUserId, documentId);

		return ResponseDTO.ok(
				"Get document successful",
				documentDetailProjection
		);
	}

	/**
	 * Lấy thông tin một danh sách tài liệu
	 *
	 * @param classId     ID lớp
	 * @param directoryId ID thư mục
	 * @return {@code List<DTO>}
	 */
	@PreAuthorize("@ClassSecurity.canViewClass(#classId) and @ClassSecurity.directoryInClass(#classId, #directoryId)")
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

		DocumentStorageProjection documentStorageProjection = documentService.findStorageByIdOrThrow(documentId);

		StreamingResponseBody streamingResponseBody = outputStream -> {
			try (InputStream inputStream =
						 documentService.openStream(clientUserId, documentStorageProjection)) {
				inputStream.transferTo(outputStream);
			}
		};

		ContentDisposition contentDisposition =
				(Set.of("application/pdf","image/png","image/jpeg","image/webp","text/plain")
						.contains(documentStorageProjection.getFileMime()) ? ContentDisposition.inline() : ContentDisposition.attachment())
						.filename(
								documentStorageProjection.getFileName(),
								StandardCharsets.UTF_8
						)
						.build();

		return ResponseEntity.ok()
				.contentType(
						MediaType.parseMediaType(documentStorageProjection.getFileMime())
				)
				.header(
						HttpHeaders.CONTENT_DISPOSITION,
						contentDisposition.toString()
				)
				//.contentLength(file.size())
				.body(streamingResponseBody);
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
			HttpServletResponse response,
			@PathVariable Long documentId
	) {
		Authentication authentication = authService.getAuthentication();
		Long clientUserId = jwtService.extractUserIdFromAuthentication(authentication);

		response.setHeader("Cache-Control", "private, no-store");
		DocumentPreviewUrlResponseDto documentPreviewUrlResponseDto = documentService.getPreviewUrl(clientUserId, documentId);

		return ResponseDTO.ok(
				"Get document preview URL successful",
				documentPreviewUrlResponseDto
		);
	}

	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping(value="/documents/{documentId}/text", produces="text/plain;charset=UTF-8")
	public ResponseEntity<String> previewText(@PathVariable Long documentId) {
		return ResponseEntity.ok().header("Cache-Control", "private, no-store")
				.body(documentService.previewText(documentId));
	}
}
