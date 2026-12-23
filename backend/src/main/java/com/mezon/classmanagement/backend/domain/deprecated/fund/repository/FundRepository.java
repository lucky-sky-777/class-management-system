package com.mezon.classmanagement.backend.domain.deprecated.fund.repository;

import com.mezon.classmanagement.backend.domain.deprecated.fund.entity.Fund;
import com.mezon.classmanagement.backend.domain.deprecated.fund.projection.FundBaseProjection;
import com.mezon.classmanagement.backend.domain.deprecated.fund.projection.FundSummaryProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FundRepository extends JpaRepository<Fund, Long> {

	boolean existsByClazz_IdAndId(Long classId, Long id);
	@Query("""
	SELECT
		fund.id AS id,
		class.id AS classId,
		fund.type AS type,
		fund.amount AS amount,
		fund.title AS title,
		fund.description AS description,
		fund.createdAt AS createdAt,
		creator.id AS creatorUserId
	FROM Fund fund
	JOIN fund.clazz class
	JOIN fund.creator creator
	WHERE class.id = :classId
	ORDER BY fund.createdAt DESC
	""")
	List<FundBaseProjection> getByClazz_IdOrderByCreatedAtDesc(@Param("classId") Long classId);

	@Query("""
	SELECT
		CAST(
  			COALESCE(SUM(fund.amount), 0)
  			AS long
  		) AS balance,
		CAST(
			COALESCE(SUM(
				CASE
					WHEN fund.type = com.mezon.classmanagement.backend.domain.deprecated.fund.entity.Fund.Type.INCOME
					THEN fund.amount
					ELSE 0
				END
			), 0)
			AS long
		) AS totalIncome,
		CAST(
			COALESCE(SUM(
				CASE
					WHEN fund.type = com.mezon.classmanagement.backend.domain.deprecated.fund.entity.Fund.Type.EXPENSE
					THEN fund.amount
					ELSE 0
				END
			), 0)
			AS long
		) AS totalExpense
	FROM Fund fund
	WHERE fund.clazz.id = :classId
	""")
	Optional<FundSummaryProjection> getSummaryByClassId(@Param("classId") Long classId);

	Optional<Fund> findByClazz_IdAndId(Long classId, Long fundId);
}
