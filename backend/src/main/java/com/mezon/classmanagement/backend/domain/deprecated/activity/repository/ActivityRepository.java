package com.mezon.classmanagement.backend.domain.deprecated.activity.repository;

import com.mezon.classmanagement.backend.domain.deprecated.activity.entity.Activity;
import com.mezon.classmanagement.backend.domain.deprecated.activity.projection.ActivityDetailProjection;
import com.mezon.classmanagement.backend.domain.deprecated.activity.projection.ActivitySummaryBaseProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long> {

	boolean existsByClazz_IdAndId(Long classId, Long id);

	Optional<Activity> findByClazz_IdAndId(Long classId, Long activityId);

	@Query("""
	SELECT
		activity.id AS id,
		class.id AS classId,
		activity.name AS name,
		activity.description AS description,
		activity.startAt AS startAt,
		activity.endAt AS endAt,
		activity.registrationEndAt AS registrationEndAt,
		activity.location AS location,
		activity.point AS point,
		activity.isMandatory AS isMandatory,
		activity.createdAt AS createdAt
	FROM Activity activity
	JOIN activity.clazz class
	WHERE class.id = :classId
	ORDER BY activity.createdAt DESC
	""")
	List<ActivityDetailProjection> getByClazz_Id(@Param("classId") Long classId);

	@Query("""
        SELECT
            classUser.user.id AS userId,
            classUser.user.displayName AS userDisplayName,
            classUser.user.avatarUrl AS userAvatarUrl,
            CAST(COALESCE(SUM(activity.point), 0) AS short) AS totalPoint
        FROM ClassUser classUser
        LEFT JOIN ActivityRegistration activityRegistration
            ON activityRegistration.creator.id = classUser.user.id
            AND activityRegistration.clazz.id = classUser.clazz.id
            AND activityRegistration.status = 'APPROVED'
        LEFT JOIN Activity activity
            ON activity.id = activityRegistration.activity.id
        WHERE classUser.clazz.id = :classId
        GROUP BY classUser.user.id, classUser.user.displayName, classUser.user.avatarUrl
        ORDER BY COALESCE(SUM(activity.point), 0) DESC
    """)
	List<ActivitySummaryBaseProjection> getSummaries(@Param("classId") Long classId);

}
