package com.mezon.classmanagement.backend.domain.deprecated.fund.paymentaccount.repository;

import com.mezon.classmanagement.backend.domain.deprecated.fund.paymentaccount.entity.PaymentAccount;
import com.mezon.classmanagement.backend.domain.deprecated.fund.paymentaccount.projection.PaymentAccountBankProjection;
import com.mezon.classmanagement.backend.domain.deprecated.fund.paymentaccount.projection.PaymentAccountDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentAccountRepository extends JpaRepository<PaymentAccount, Long> {
	@Query("""
	SELECT
		paymentAccount.id AS id,
		class.id AS classId,
		paymentAccount.bankCode AS bankCode,
		paymentAccount.number AS number,
		paymentAccount.name AS name,
		paymentAccount.qrCodeUrl AS qrCodeUrl,
		creator.id AS creatorUserId,
		creator.displayName AS creatorDisplayName,
		creator.avatarUrl AS creatorAvatarUrl,
		paymentAccount.createdAt AS createdAt
	FROM PaymentAccount paymentAccount
	JOIN paymentAccount.clazz class
	JOIN paymentAccount.creator creator
	WHERE class.id = :classId
	""")
	Optional<PaymentAccountDetailProjection> getByClazz_Id(@Param("classId") Long classId);

	@Query("""
	SELECT
		paymentAccount.bankCode AS bankCode,
		paymentAccount.number AS number,
		paymentAccount.name AS name
	FROM PaymentAccount paymentAccount
	WHERE paymentAccount.clazz.id = :classId
	""")
	Optional<PaymentAccountBankProjection> findBankInfoByClazz_Id(@Param("classId") Long classId);

	Optional<PaymentAccount> findByClazz_Id(Long classId);
}
