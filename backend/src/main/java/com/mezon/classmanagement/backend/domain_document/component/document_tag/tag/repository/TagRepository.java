package com.mezon.classmanagement.backend.domain_document.component.document_tag.tag.repository;

import com.mezon.classmanagement.backend.domain_document.component.document_tag.tag.entity.Tag;
import com.mezon.classmanagement.backend.domain_document.component.document_tag.tag.projection.TagProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TagRepository extends JpaRepository<Tag, Long> {

	@Query("""
		SELECT t.id AS id, t.name AS name, t.slug AS slug
		FROM Tag t
		WHERE t.slug = :slug
		""")
	Optional<TagProjection> findBySlug(@Param("slug") String slug);

	boolean existsBySlug(String slug);

	@Query("""
		SELECT t.id AS id, t.name AS name, t.slug AS slug
		FROM Tag t
		WHERE t.id IN :ids
		""")
	List<TagProjection> findByIdIn(@Param("ids") List<Long> ids);

	@Query("""
		SELECT t.id AS id, t.name AS name, t.slug AS slug
		FROM Tag t
		""")
	List<TagProjection> findAllProjectedBy();

	long countByIdIn(Collection<Long> ids);

	@Query(value = """
	SELECT pg_advisory_xact_lock(
		hashtextextended('tags:slug:' || :slug, 0)
	)
	""", nativeQuery = true
	)
	void lockSlug(@Param("slug") String slug);
}
