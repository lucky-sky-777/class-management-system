package com.mezon.classmanagement.backend.domain_document.component.document_tag.repository;

import com.mezon.classmanagement.backend.domain_document.component.document_tag.entity.DocumentTag;
import com.mezon.classmanagement.backend.domain_document.component.document_tag.projection.DocumentTagIdsProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface DocumentTagRepository extends JpaRepository<DocumentTag, Long> {

	Optional<DocumentTag> findByDocument_Id(Long documentId);

	@Query("""
		SELECT dt.tagIds AS tagIds
		FROM DocumentTag dt
		WHERE dt.document.id = :documentId
		""")
	Optional<DocumentTagIdsProjection> findTagIdsByDocumentId(@Param("documentId") Long documentId);

}
