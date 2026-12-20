package com.mezon.classmanagement.backend.infrastructure.api.key.repository;

import com.mezon.classmanagement.backend.infrastructure.api.key.entity.ApiKey;
import com.mezon.classmanagement.backend.infrastructure.api.key.projection.ApiKeySecretProjection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApiKeyRepository extends JpaRepository<ApiKey, Long> {

	List<ApiKeySecretProjection> findAllByProvider(ApiKey.Provider provider);

}
