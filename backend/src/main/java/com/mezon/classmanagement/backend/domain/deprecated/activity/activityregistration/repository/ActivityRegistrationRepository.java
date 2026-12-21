package com.mezon.classmanagement.backend.domain.deprecated.activity.activityregistration.repository;

import com.mezon.classmanagement.backend.domain.deprecated.activity.activityregistration.entity.ActivityRegistration;
import com.mezon.classmanagement.backend.domain.deprecated.activity.activityregistration.projection.ActivityRegistrationDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityRegistrationRepository extends JpaRepository<ActivityRegistration, Long> {

	boolean existsByClazz_IdAndActivity_IdAndCreator_IdAndStatus(
			Long classId,
			Long activityId,
			Long creatorUserId,
			ActivityRegistration.Status status
	);

	List<ActivityRegistration> findByClazz_IdAndActivity_IdAndId(
			Long classId,
			Long activityId,
			Long activityRegistrationId
	);
	List<ActivityRegistration> findByClazz_IdAndActivity_IdAndCreator_IdAndId(
			Long classId,
			Long activityId,
			Long creatorUserId,
			Long activityRegistrationId
	);

	@Query("""
	SELECT
		activityRegistration.id AS id,
		class.id AS classId,
		activity.id AS activityId,
		activityRegistration.proofUrl AS proofUrl,
		activityRegistration.createdAt AS createdAt,
		creator.id AS creatorUserId,
		creator.displayName AS creatorDisplayName,
		creator.avatarUrl AS creatorAvatarUrl,
		activityRegistration.status AS status,
		actor.id AS actorUserId,
		actor.displayName AS actorDisplayName,
		actor.avatarUrl AS actorAvatarUrl
	FROM ActivityRegistration activityRegistration
	JOIN activityRegistration.clazz class
	JOIN activityRegistration.activity activity
	LEFT JOIN activityRegistration.creator creator
	LEFT JOIN activityRegistration.actor actor
	WHERE class.id = :classId AND activity.id = :activityId
	ORDER BY activityRegistration.createdAt DESC
	""")
	List<ActivityRegistrationDetailProjection> getByClazz_IdAndActivity_Id(
			@Param("classId") Long classId,
			@Param("activityId") Long activityId
	);

}
