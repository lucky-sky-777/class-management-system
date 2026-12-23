package com.mezon.classmanagement.backend.domain.directory.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import com.mezon.classmanagement.backend.domain.directory.entity.Directory;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectoryAccessProjection;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectoryDetailProjection;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectorySlugProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DirectoryRepository extends JpaRepository<Directory, Long> {

	@Query(value = """
    SELECT pg_advisory_xact_lock(
    	hashtextextended('directories:slug:' || :slug, 0)
    )
    """, nativeQuery = true
	)
	void lockSlug(@Param("slug") String slug);

	@Query(value = """
    SELECT pg_advisory_xact_lock(
    	hashtextextended('directories:classId:' || :classId || ':slug:' || :slug, 0)
    )
    """, nativeQuery = true
	)
	void lockClassIdAndSlug(@Param("classId") Long classId, @Param("slug") String slug);

	@Query("""
	SELECT
		directory.id AS id,
		class.id AS classId,
		directory.name AS name,
		directory.slug AS slug,
		creator.id AS creatorUserId,
		directory.createdAt AS createdAt
	FROM Directory directory
	JOIN directory.clazz class
	LEFT JOIN directory.creator creator
	WHERE class.id = :classId
	ORDER BY directory.name ASC
	""")
	List<DirectoryDetailProjection> getByClazz_Id(@Param("classId") Long classId);

	@Query("""
	SELECT
		directory.id AS id,
		directory.clazz.id AS classId,
		directory.slug AS slug,
		creator.id AS creatorUserId
	FROM Directory directory
	LEFT JOIN directory.creator creator
	WHERE directory.clazz.id = :classId
		AND directory.id = :id
	""")
	Optional<DirectoryAccessProjection> findAccessByClazz_IdAndId(
			@Param("classId") Long classId,
			@Param("id") Long id
	);

	@Query("""
	SELECT
		directory.id AS id,
		directory.clazz.id AS classId,
		directory.slug AS slug
	FROM Directory directory
	WHERE directory.id = :id
	""")
	Optional<DirectorySlugProjection> findSlugById(@Param("id") Long id);

	boolean existsByClazz_IdAndId(Long classId, Long id);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<Directory> findByClazz_IdAndId(Long classId, Long id);

	boolean existsBySlug(String slug);

	boolean existsByClazz_IdAndSlug(Long classId, String slug);

	boolean existsByClazz_IdAndSlugAndIdNot(Long classId, String slug, Long id);

	boolean existsByClazz_IdAndNameAndIdNot(Long classId, String name, Long id);

}
