package com.mezon.classmanagement.backend.domain.deprecated.fund.fundpayment.repository;

import com.mezon.classmanagement.backend.domain.deprecated.fund.fundpayment.entity.FundPayment;
import com.mezon.classmanagement.backend.domain.deprecated.fund.fundpayment.projection.FundPaymentDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FundPaymentRepository extends JpaRepository<FundPayment, Long> {
	boolean existsByClazz_IdAndFund_IdAndCreator_IdAndStatus(
			Long classId,
			Long fundId,
			Long creatorUserId,
			FundPayment.Status status
	);

	@Query("""
	SELECT
		fundPayment.id AS id,
		class.id AS classId,
		fund.id AS fundId,
		fundPayment.proofUrl AS proofUrl,
		fundPayment.createdAt AS createdAt,
		creator.id AS creatorUserId,
		creator.displayName AS creatorDisplayName,
		creator.avatarUrl AS creatorAvatarUrl,
		fundPayment.status AS status,
		actor.id AS actorUserId,
		actor.displayName AS actorDisplayName,
		actor.avatarUrl AS actorAvatarUrl
	FROM FundPayment fundPayment
	JOIN fundPayment.clazz class
	JOIN fundPayment.fund fund
	JOIN fundPayment.creator creator
	LEFT JOIN fundPayment.actor actor
	WHERE class.id = :classId AND fund.id = :fundId
	""")
	List<FundPaymentDetailProjection> getByClazz_IdAndFund_Id(
			@Param("classId") Long classId,
			@Param("fundId") Long fundId
	);

	List<FundPayment> findByClazz_IdAndFund_IdAndId(Long classId, Long fundId, Long fundPaymentId);
	List<FundPayment> findByClazz_IdAndFund_IdAndCreator_IdAndId(Long classId, Long fundId, Long creatorUserId, Long fundPaymentId);
}
