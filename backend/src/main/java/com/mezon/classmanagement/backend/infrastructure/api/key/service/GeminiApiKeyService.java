package com.mezon.classmanagement.backend.infrastructure.api.key.service;

import com.mezon.classmanagement.backend.common.env.GeminiEnv;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.EmbeddingExceptionMessage;
import com.mezon.classmanagement.backend.infrastructure.api.key.entity.ApiKey;
import com.mezon.classmanagement.backend.infrastructure.api.key.projection.ApiKeySecretProjection;
import com.mezon.classmanagement.backend.infrastructure.api.key.repository.ApiKeyRepository;
import lombok.AccessLevel;
import lombok.experimental.FieldDefaults;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Service
public class GeminiApiKeyService {

	GeminiEnv geminiEnv;

	AtomicInteger currentApiKeyIndex = new AtomicInteger(0);

	ApiKeyRepository apiKeyRepository;

	List<String> keyList = new ArrayList<>();
	public List<String> getKeyList() {
		return geminiEnv.apiKeyList;
	}

	Map<String, Instant> blockedUntil = new ConcurrentHashMap<>();

	@Autowired
	public GeminiApiKeyService(ApiKeyRepository apiKeyRepository, GeminiEnv geminiEnv) {
		this.apiKeyRepository = apiKeyRepository;
		this.geminiEnv = geminiEnv;
		//initialize();
	}

	private void initialize() {
		if (keyList.isEmpty()) {
			loadAll();
		}
	}

	public void refresh() {
		keyList.clear();
		loadAll();
	}

	private void loadAll() {
		keyList.addAll(
				apiKeyRepository
						.findAllByProvider(ApiKey.Provider.GEMINI)
						.stream()
						.map(ApiKeySecretProjection::getKeyEncrypt)
						.toList()
		);
	}

	public void rateLimit(String key, Instant until) {
		blockedUntil.merge(key, until, (a, b) -> a.isAfter(b) ? a : b);
	}

	public String nextApiKey() {
		List<String> keys = getKeyList();
		if (keys == null || keys.isEmpty()) {
			throw new IllegalStateException(EmbeddingExceptionMessage.EMPTY_API_KEYS);
		}
		int start = currentApiKeyIndex.getAndUpdate(index -> (index + 1) % keys.size());
		Instant now = Instant.now();
		for (int keyOffset = 0; keyOffset < keys.size(); keyOffset++) {
			String key = keys.get((start + keyOffset) % keys.size());
			if (!blockedUntil.getOrDefault(key, Instant.MIN).isAfter(now)) {
				return key;
			}
		}
		throw new GlobalException(GlobalException.Type.TOO_MANY_REQUEST, EmbeddingExceptionMessage.QUOTA_EXHAUSTED);
	}
}
