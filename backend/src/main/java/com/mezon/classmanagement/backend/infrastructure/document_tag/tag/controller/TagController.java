package com.mezon.classmanagement.backend.infrastructure.document_tag.tag.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.dto.TagCreateRequest;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.projection.TagProjection;
import java.util.List;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@PreAuthorize("@TokenSecurity.isValid()")
@RequestMapping("/api/tags")
@RestController
public class TagController {

	TagService  tagService;

	@GetMapping
	public ResponseDTO<List<TagProjection>> getAll() {
		List<TagProjection> data = tagService.getAllTags();
		return ResponseDTO.ok(
				"Get all tags successfull",
				data
		);
	}

	@PostMapping
	public ResponseDTO<Void> create(
			@Valid @RequestBody TagCreateRequest request
	) {
		tagService.create(request.getName());
		return ResponseDTO.ok(
				"Create tag successful",
				null
		);
	}

	@DeleteMapping("/{tagId}")
	public ResponseDTO<Void> delete(
			@PathVariable
			Long tagId
	) {
		tagService.delete(tagId);
		return ResponseDTO.ok(
				"Delete tag successful",
				null
		);
	}

}