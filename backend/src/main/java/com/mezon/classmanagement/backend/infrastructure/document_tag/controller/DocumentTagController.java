package com.mezon.classmanagement.backend.infrastructure.document_tag.controller;

import com.mezon.classmanagement.backend.infrastructure.ingest.service.FileInspection;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.projection.TagProjection;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import com.mezon.classmanagement.backend.infrastructure.validator.ValidFile;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/document-tags")
@RestController
public class DocumentTagController {
	private final FileInspection inspection;

	TagService tagService;

	@PreAuthorize("@TokenSecurity.isValid()")
	@PostMapping(
			path = "/extract",
			consumes = MediaType.MULTIPART_FORM_DATA_VALUE
	)
	public ResponseDTO<List<String>> extractTagList(
			@RequestParam
			@ValidFile(maxSize = 20L * 1024 * 1024)
			MultipartFile multipartFile
	) throws Exception {
		List<String> tagList = tagService.extractTagsWithVnCoreNLP(inspection.direct(multipartFile).chunks(), 20);

		return ResponseDTO.ok(
				"Extract tag list successful",
				tagList
		);
	}

	@PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
	@GetMapping("/{documentId}/tags")
	public ResponseDTO<List<TagProjection>> getTagList(
			@PathVariable Long documentId
	) {
		List<TagProjection> data = tagService.getTagsOfDocument(documentId);

		return ResponseDTO.ok(
				"Get tag list successful",
				data
		);
	}

	@PreAuthorize("@ClassSecurity.manageDocumentById(#documentId)")
	@PatchMapping("/{documentId}/tags")
	public ResponseDTO<Void> updateTagList(
			@PathVariable Long documentId,
			@RequestBody Long[] tagIds
	) {
		tagService.replaceTags(documentId, tagIds);
		return ResponseDTO.ok(
				"Update tag list successful",
				null
		);
	}

}
