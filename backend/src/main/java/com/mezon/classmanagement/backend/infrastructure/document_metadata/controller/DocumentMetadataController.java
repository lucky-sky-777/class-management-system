package com.mezon.classmanagement.backend.infrastructure.document_metadata.controller;

import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.infrastructure.document_metadata.projection.DocumentMetadataProjection;
import com.mezon.classmanagement.backend.infrastructure.document_metadata.service.DocumentMetadataService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/documents")
@RestController
public class DocumentMetadataController {

    DocumentMetadataService documentMetadataService;

    @PreAuthorize("@ClassSecurity.canViewDocument(#documentId)")
    @GetMapping("/{documentId}/metadata")
    public ResponseDTO<DocumentMetadataProjection> getMetadata(
            @PathVariable
            Long documentId
    ) {
        DocumentMetadataProjection documentMetadataProjection = documentMetadataService
                .getMetadata(documentId)
                .orElse(null);

        if (documentMetadataProjection == null) {
            return ResponseDTO.ok(
                    "No metadata found",
                    null
            );
        }

        return ResponseDTO.ok(
                "Get metadata successful",
                documentMetadataProjection
        );
    }

    @PreAuthorize("@ClassSecurity.manageDocumentById(#documentId)")
    @PatchMapping("/{documentId}/metadata")
    public ResponseDTO<Void> patchMetadata(
            @PathVariable
            Long documentId,

            @RequestBody
            Map<String, Object> metadata
    ) {
        documentMetadataService.patchMetadata(documentId, metadata);

        return ResponseDTO.ok(
                "Update metadata successful",
                null
        );
    }

}