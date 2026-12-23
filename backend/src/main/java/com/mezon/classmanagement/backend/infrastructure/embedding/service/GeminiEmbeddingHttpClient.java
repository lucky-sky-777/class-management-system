package com.mezon.classmanagement.backend.infrastructure.embedding.service;

import java.time.Duration;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.io.IOException;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mezon.classmanagement.backend.common.constant.GeminiConstant;
import com.mezon.classmanagement.backend.common.env.GeminiEnv;
import com.mezon.classmanagement.backend.infrastructure.api.key.service.GeminiApiKeyService;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.request.text.GeminiTextEmbeddingRequest;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.response.EmbeddingBatchResponse;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.response.EmbeddingResponse;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

/**
 * Low-level HTTP client for Gemini embedding endpoints with bounded retries for transient failures.
 */
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class GeminiEmbeddingHttpClient {

	ObjectMapper objectMapper;
	HttpClient httpClient;
	GeminiEnv geminiEnv;
	GeminiApiKeyService geminiApiKeyService;

	private static final int MAX_ATTEMPTS = 3;
	private static final long MAX_WAIT_MS = 2000;

	BaseVector send(String json) throws Exception {
		String body = execute(geminiEnv.apiUrl, json);
		EmbeddingResponse response = objectMapper.readValue(body, EmbeddingResponse.class);
		return new BaseVector(convertListToArray(response.embedding().values()));
	}

	List<BaseVector> sendBatch(String json) throws Exception {
		String body = execute(geminiEnv.batchApiUrl, json);
		EmbeddingBatchResponse response = objectMapper.readValue(body, EmbeddingBatchResponse.class);
		return response.embeddings().stream()
				.map(data -> new BaseVector(convertListToArray(data.values())))
				.toList();
	}

	private String execute(String url, String json) throws Exception {
		try {
			for (int attempt = 1; ; attempt++) {
				String key = geminiApiKeyService.nextApiKey();
				HttpResponse<String> response;
				try {
					response = getResponse(buildRequest(url, key, json));
				} catch (IOException e) {
					if (attempt == MAX_ATTEMPTS) throw e;
					Thread.sleep(250L * attempt);
					continue;
				}
				System.out.println(response.body());
				int status = response.statusCode();
				if (status == 200) return response.body();
				long wait = retryDelay(response, 250L * attempt);
				if (status == 429) {
					geminiApiKeyService.rateLimit(key, Instant.now().plusMillis(Math.max(wait, 1000)));
					if (attempt == MAX_ATTEMPTS || wait > MAX_WAIT_MS) {
						throw new GlobalException(GlobalException.Type.TOO_MANY_REQUEST, "Gemini rate limit");
					}
				} else if (attempt == MAX_ATTEMPTS || wait > MAX_WAIT_MS
						|| (status != 408 && status != 500 && status != 502 && status != 503 && status != 504)) {
					throw new IOException("Gemini embedding HTTP " + status);
				}
				Thread.sleep(wait);
			}
		} catch (InterruptedException e) {
			Thread.currentThread().interrupt();
			throw e;
		}
	}

	private static long retryDelay(HttpResponse<?> response, long fallback) {
		String value = response.headers().firstValue("Retry-After").orElse(null);
		if (value == null) return fallback;
		try {
			return Math.max(0, Math.multiplyExact(Long.parseLong(value), 1000L));
		} catch (ArithmeticException e) {
			return Long.MAX_VALUE;
		} catch (NumberFormatException e) {
			try {
				Instant until = ZonedDateTime.parse(value, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant();
				return Math.max(0, Duration.between(Instant.now(), until).toMillis());
			} catch (DateTimeParseException invalid) {
				return fallback;
			}
		}
	}

	void ping() {
		for (String key : geminiApiKeyService.getKeyList()) {
			try {
				GeminiTextEmbeddingRequest request = new GeminiTextEmbeddingRequest(
						GeminiConstant.Model.GEMINI_EMBEDDING_2.getName(),
						new GeminiTextEmbeddingRequest.Content(
								List.of(new GeminiTextEmbeddingRequest.Part("test"))
						),
						1536
				);

				String jsonBody = objectMapper.writeValueAsString(request);
				HttpRequest httpRequest = buildRequest(geminiEnv.apiUrl, key, jsonBody);
				HttpResponse<String> response = getResponse(httpRequest);

				System.out.println("Gemini ping HTTP " + response.statusCode());
			} catch (Exception e) {
				// intentionally ignored, matching prior behavior
			}
		}
	}

	private HttpRequest buildRequest(String url, String apiKey, String json) {
		return HttpRequest.newBuilder()
				.uri(URI.create(url))
				.timeout(Duration.ofSeconds(30))
				.header("x-goog-api-key", apiKey)
				.header("Content-Type", "application/json")
				.POST(HttpRequest.BodyPublishers.ofString(json))
				.build();
	}

	private HttpResponse<String> getResponse(HttpRequest request) throws Exception {
		return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
	}

	private static float[] convertListToArray(List<Float> floatList) {
		float[] floatArray = new float[floatList.size()];
		for (int i = 0; i < floatList.size(); i++) {
			floatArray[i] = floatList.get(i);
		}
		return floatArray;
	}

}
