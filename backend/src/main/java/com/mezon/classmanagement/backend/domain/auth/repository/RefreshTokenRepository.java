package com.mezon.classmanagement.backend.domain.auth.repository;

import com.mezon.classmanagement.backend.domain.auth.entity.RefreshToken;
import com.mezon.classmanagement.backend.domain.auth.projection.RefreshTokenStatusProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

	@Modifying
	@Query("update RefreshToken t set t.revoked = true where t.jti = :jti and t.revoked = false and t.expiryDate > :now")
	int consume(@Param("jti") String jti, @Param("now") Instant now);

	Optional<RefreshToken> findByJti(String jti);

	Optional<RefreshTokenStatusProjection> findProjectedByJti(String jti);

}