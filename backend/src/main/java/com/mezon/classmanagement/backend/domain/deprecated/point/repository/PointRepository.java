package com.mezon.classmanagement.backend.domain.deprecated.point.repository;

import com.mezon.classmanagement.backend.domain.deprecated.point.entity.Point;
import com.mezon.classmanagement.backend.domain.deprecated.point.projection.MonthPointRankingBaseProjection;
import com.mezon.classmanagement.backend.domain.deprecated.point.projection.PointDetailProjection;
import com.mezon.classmanagement.backend.domain.deprecated.point.projection.WeekPointRankingBaseProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface PointRepository extends JpaRepository<Point, Long> {
	Optional<Point> findByClazz_IdAndId(Long classId, Long pointId);

	@Query("""
	SELECT
		point.id AS id,
		class.id AS classId,
		group.id AS groupId,
		point.description AS description,
		point.point AS point,
		actor.id AS actorUserId,
		actor.displayName AS actorDisplayName,
		actor.avatarUrl AS actorAvatarUrl,
		point.createdAt AS createdAt
	FROM Point point
	JOIN point.clazz class
	JOIN point.group group
	JOIN point.actor actor
	WHERE class.id = :classId AND group.id = :groupId
	ORDER BY point.createdAt DESC
	""")
	List<PointDetailProjection> getByClazz_IdAndGroup_IdOrderByCreatedAtDesc(
			@Param("classId") Long classId,
			@Param("groupId") Long groupId
	);

	@Query("""
	SELECT
		point.id AS id,
		class.id AS classId,
		group.id AS groupId,
		point.description AS description,
		point.point AS point,
		actor.id AS actorUserId,
		actor.displayName AS actorDisplayName,
		actor.avatarUrl AS actorAvatarUrl,
		point.createdAt AS createdAt
	FROM Point point
	JOIN point.clazz class
	JOIN point.group group
	JOIN point.actor actor
	WHERE class.id = :classId AND (point.createdAt BETWEEN :startAt AND :endAt)
	ORDER BY group.id ASC, point.createdAt DESC
	""")
	List<PointDetailProjection> getByClazz_IdOrderByGroup_IdAscCreatedAtDescFilterByStartAtAndEndAt(
			@Param("classId") Long classId,
			@Param("startAt") Instant startAt,
			@Param("endAt") Instant endAt
	);

	@Query("""
	SELECT
		point.id AS id,
		class.id AS classId,
		group.id AS groupId,
		point.description AS description,
		point.point AS point,
		actor.id AS actorUserId,
		actor.displayName AS actorDisplayName,
		actor.avatarUrl AS actorAvatarUrl,
		point.createdAt AS createdAt
	FROM Point point
	JOIN point.clazz class
	JOIN point.group group
	JOIN point.actor actor
	WHERE class.id = :classId AND group.id = :groupId AND (point.createdAt BETWEEN :startAt AND :endAt)
	ORDER BY point.createdAt DESC
	""")
	List<PointDetailProjection> getByClazz_IdAndGroup_IdOrderByCreatedAtDescFilterByStartAtAndEndAt(
			@Param("classId") Long classId,
			@Param("groupId") Long groupId,
			@Param("startAt") Instant startAt,
			@Param("endAt") Instant endAt
	);

	@Query("""
	SELECT
		group.name AS groupName,
		CAST(SUM(point.point) AS short) AS totalPoint
	FROM Point point
	JOIN point.group group
	JOIN point.clazz class
	WHERE class.id = :classId
		AND point.createdAt >= :currentWeekStartAt
		AND point.createdAt <= :now
	GROUP BY group.id, group.name
	ORDER BY SUM(point.point) DESC
	""")
	List<WeekPointRankingBaseProjection> getWeekRankingHasPointGroupByClass(
			@Param("classId") Long classId,
			@Param("currentWeekStartAt") Instant currentWeekStartAt,
			@Param("now") Instant now
	);

	@Query("""
	SELECT
		group.name AS groupName,
		CAST(COALESCE(SUM(point.point), 0) AS short) AS totalPoint
	FROM Group group
	LEFT JOIN Point point
		ON point.group.id = group.id
		AND point.createdAt >= :currentWeekStartAt
		AND point.createdAt <= :now
		AND point.clazz.id = :classId
	WHERE group.clazz.id = :classId
	GROUP BY group.id, group.name
	ORDER BY COALESCE(SUM(point.point), 0) DESC
	""")
	List<WeekPointRankingBaseProjection> getWeekRankingAllGroupByClass(
			@Param("classId") Long classId,
			@Param("currentWeekStartAt") Instant currentWeekStartAt,
			@Param("now") Instant now
	);

	@Query("""
	SELECT
		CAST(COALESCE(SUM(
			CASE
				WHEN point.createdAt >= :week1StartAt
				 AND point.createdAt <= :week1EndAt
				THEN point.point
				ELSE 0
			END
		), 0) AS short) AS week1Point,
		CAST(COALESCE(SUM(
			CASE
				WHEN point.createdAt >= :week2StartAt
				 AND point.createdAt <= :week2EndAt
				THEN point.point
				ELSE 0
			END
		), 0) AS short) AS week2Point,
		CAST(COALESCE(SUM(
			CASE
				WHEN point.createdAt >= :week3StartAt
				 AND point.createdAt <= :week3EndAt
				THEN point.point
				ELSE 0
			END
		), 0) AS short) AS week3Point,
		CAST(COALESCE(SUM(
			CASE
				WHEN point.createdAt >= :week4StartAt
				 AND point.createdAt <= :week4EndAt
				THEN point.point
				ELSE 0
			END
		), 0) AS short) AS week4Point,
		group.name AS groupName,
		CAST(COALESCE(SUM(point.point), 0) AS short) AS totalPoint
	FROM Group group
	LEFT JOIN Point point
		ON point.group.id = group.id
		AND point.clazz.id = :classId
		AND point.createdAt >= :week1StartAt
		AND point.createdAt <= :week4EndAt
	WHERE group.clazz.id = :classId
	GROUP BY group.id, group.name
	ORDER BY COALESCE(SUM(point.point), 0) DESC
	""")
	List<MonthPointRankingBaseProjection> getMonthRankingByClass(
			@Param("classId") Long classId,
			@Param("week1StartAt") Instant week1StartAt,
			@Param("week1EndAt") Instant week1EndAt,
			@Param("week2StartAt") Instant week2StartAt,
			@Param("week2EndAt") Instant week2EndAt,
			@Param("week3StartAt") Instant week3StartAt,
			@Param("week3EndAt") Instant week3EndAt,
			@Param("week4StartAt") Instant week4StartAt,
			@Param("week4EndAt") Instant week4EndAt
	);

}
