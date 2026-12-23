package com.mezon.classmanagement.backend.domain.auth.oauth2.repository;

import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.OAuthAuthorization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import java.util.Optional;

@Repository
public interface OAuthAuthorizationRepository extends JpaRepository<OAuthAuthorization, String> {
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<OAuthAuthorization> findByOriginAndCode(String origin, String code);
}