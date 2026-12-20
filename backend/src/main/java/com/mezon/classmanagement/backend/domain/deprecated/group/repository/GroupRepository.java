package com.mezon.classmanagement.backend.domain.deprecated.group.repository;

import com.mezon.classmanagement.backend.domain.deprecated.group.entity.Group;
import com.mezon.classmanagement.backend.domain.deprecated.group.projection.GroupDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {
	List<Group> findByClazz_Id(Long classId);
	Optional<Group> findByClazz_IdAndId(Long classId, Long groupId);

	@Query("""
	SELECT
		group.id AS id,
		class.id AS classId,
		group.name AS name,
		group.createdAt AS createdAt
	FROM Group group
	JOIN group.clazz class
	WHERE class.id = :classId
	ORDER BY group.createdAt ASC
	""")
	List<GroupDetailProjection> getByClazz_IdOrderByCreatedAtAsc(@Param("classId") Long classId);

	boolean existsByClazz_IdAndId(Long classId, Long groupId);
}
