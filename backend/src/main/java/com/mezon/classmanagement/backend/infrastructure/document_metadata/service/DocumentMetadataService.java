package com.mezon.classmanagement.backend.infrastructure.document_metadata.service;

import com.mezon.classmanagement.backend.common.security.ClassSecurity;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.infrastructure.document_metadata.entity.DocumentMetadata;
import com.mezon.classmanagement.backend.infrastructure.document_metadata.projection.DocumentMetadataProjection;
import com.mezon.classmanagement.backend.infrastructure.document_metadata.repository.DocumentMetadataRepository;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Slf4j
@Service
public class DocumentMetadataService {
    private final ClassSecurity security;

    private static final String AUTHOR_KEY = "author";

    DocumentMetadataRepository  documentMetadataRepository;
    DocumentRepository  documentRepository;

    S3Service s3Service;

    private static final Set<String> EDITABLE_FIELDS = Set.of(
            AUTHOR_KEY
    );

    private static final int MAX_TEXT_LENGTH = 255;

    @Transactional
    public void saveMetadata(Long documentId, Map<String, Object> metadata){
        Document document = documentRepository
                .findById(documentId)
                .orElse(null);

        if(document == null){
            log.warn("Skip metadata. Document not found: {}", documentId);
            return;
        }

        Optional<DocumentMetadata> existing = documentMetadataRepository
                .findByDocument_Id(document.getId());

        DocumentMetadata documentMetadata;
        if (existing.isPresent()) {
            documentMetadata = existing.get();
            documentMetadata.setMetadata(metadata);
        } else {
            documentMetadata = DocumentMetadata.builder()
                    .document(document)
                    .metadata(metadata)
                    .build();
        }

        documentMetadataRepository.save(documentMetadata);
    }

    @Transactional(readOnly = true)
    public Optional<DocumentMetadataProjection> getMetadata(Long documentId) {
        security.canViewDocument(documentId);
        return documentMetadataRepository.findProjectedByDocumentId(documentId);
    }

    @Transactional
    public void patchMetadata(Long documentId, Map<String, Object> patch) {
        security.requireDocumentWrite(documentId, true);
        if (patch == null || patch.isEmpty()) {
            throw new GlobalException(
                    GlobalException.Type.INVALID_REQUEST,
                    DocumentExceptionMessage.EMPTY_METADATA_PATCH
            );
        }

        if (!documentRepository.existsById(documentId)) {
            throw new GlobalException(
                    GlobalException.Type.NOT_EXISTS,
                    DocumentExceptionMessage.DOCUMENT_NOT_FOUND
            );
        }

        Set<String> rejected = new TreeSet<>();
        for (String key : patch.keySet()) {
            if (!EDITABLE_FIELDS.contains(key)) {
                rejected.add(key);
            }
        }
        if (!rejected.isEmpty()) {
            throw new GlobalException(
                    GlobalException.Type.INVALID_REQUEST,
                    DocumentExceptionMessage.UNEDITABLE_FIELDS.formatted(rejected, EDITABLE_FIELDS)
            );
        }

        for (Map.Entry<String, Object> entry : patch.entrySet()) {
            String key = entry.getKey();
            Object value = entry.getValue();

            if (!(value instanceof String text)) {
                throw new GlobalException(
                        GlobalException.Type.INVALID_REQUEST,
                        DocumentExceptionMessage.FIELD_NOT_STRING.formatted(key)
                );
            }
            if (text.isBlank()) {
                throw new GlobalException(
                        GlobalException.Type.INVALID_REQUEST,
                        DocumentExceptionMessage.FIELD_BLANK.formatted(key)
                );
            }
            if (text.length() > MAX_TEXT_LENGTH) {
                throw new GlobalException(
                        GlobalException.Type.INVALID_REQUEST,
                        DocumentExceptionMessage.FIELD_TOO_LONG.formatted(key, MAX_TEXT_LENGTH)
                );
            }
        }

        Map<String, Object> merged = new HashMap<>();

        documentMetadataRepository.findProjectedByDocumentId(documentId)
                .ifPresent(existing -> merged.putAll(existing.getMetadata()));

        merged.putAll(patch);

        saveMetadata(documentId, merged);
    }

    public Map<String, Object> extract(MultipartFile multipartFile) {
        Map<String, Object> metadataMap = new HashMap<>();

        metadataMap.put("file_name", multipartFile.getOriginalFilename());
        metadataMap.put("file_size", multipartFile.getSize());

        try {
            metadataMap.put("mime_type",
                    FileUtils.detectMimeTypeFromMultipartFile(multipartFile));
        } catch (Exception exception) {
            log.warn("Detect mime type failed, fallback to content-type header");
            metadataMap.put("mime_type", multipartFile.getContentType());
        }

        try (InputStream inputStream = multipartFile.getInputStream()) {
            dev.langchain4j.data.document.Document document =
                    FileUtils.toDocumentWithMetadata(inputStream);
            dev.langchain4j.data.document.Metadata langchainMetadata = document.metadata();

            String author = langchainMetadata.getString("dc:creator");
            if (author == null || author.isBlank()) {
                author = langchainMetadata.getString("meta:author");
            }
            if (author != null && !author.isBlank()) {
                metadataMap.put(AUTHOR_KEY, author);
            }

            String pageCount = langchainMetadata.getString("xmpTPg:NPages");
            if (pageCount == null || pageCount.isBlank()) {
                pageCount = langchainMetadata.getString("meta:page-count");
            }
            if (pageCount != null && !pageCount.isBlank()) {
                try {
                    metadataMap.put("page_count", Integer.parseInt(pageCount.trim()));
                } catch (NumberFormatException numberFormatException) {
                }
            }

            String created = langchainMetadata.getString("dcterms:created");
            if (created != null && !created.isBlank()) {
                metadataMap.put("created_date", created);
            }

            String modified = langchainMetadata.getString("dcterms:modified");
            if (modified != null && !modified.isBlank()) {
                metadataMap.put("modified_date", modified);
            }

        } catch (Exception exception) {
            log.warn("Tika extract metadata failed");
        }

        return metadataMap;
    }
}
