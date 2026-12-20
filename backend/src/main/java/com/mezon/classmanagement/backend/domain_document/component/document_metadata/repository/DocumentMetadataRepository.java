package com.mezon.classmanagement.backend.domain_document.component.document_metadata.repository;

import com.mezon.classmanagement.backend.domain_document.component.document_metadata.entity.DocumentMetadata;
import com.mezon.classmanagement.backend.domain_document.component.document_metadata.projection.DocumentMetadataProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface DocumentMetadataRepository extends JpaRepository<DocumentMetadata, Long> {

	Optional<DocumentMetadata> findByDocument_Id(Long document_Id);

	@Query("""
		SELECT
			dm.document.id AS documentId,
			dm.metadata AS metadata
		FROM DocumentMetadata dm
		WHERE dm.document.id = :documentId
		""")
	Optional<DocumentMetadataProjection> findProjectedByDocumentId(@Param("documentId") Long documentId);

}
