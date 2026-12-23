package com.mezon.classmanagement.backend.infrastructure.embedding.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mezon.classmanagement.backend.common.constant.GeminiConstant;
import com.mezon.classmanagement.backend.common.env.GeminiEnv;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.EmbeddingExceptionMessage;
import com.mezon.classmanagement.backend.infrastructure.api.key.service.GeminiApiKeyService;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.request.text.GeminiTextEmbeddingRequest;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.response.EmbeddingBatchResponse;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.response.EmbeddingResponse;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

/**
 * Low-level HTTP client for Gemini embedding endpoints with bounded retries for transient failures.
 */
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class GeminiEmbeddingHttpClient {

	private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(30);
	private static final long RETRY_INTERVAL_MILLIS = 250L;
	private static final long MIN_RATE_LIMIT_MILLIS = 1000L;
	private static final int EMBEDDING_DIMENSION = 1536;

	ObjectMapper objectMapper;
	HttpClient httpClient;
	GeminiEnv geminiEnv;
	GeminiApiKeyService geminiApiKeyService;

	private static final int MAX_ATTEMPTS = 3;
	private static final long MAX_WAIT_MS = 2000;

	BaseVector send(String json) throws Exception {
		String body = execute(geminiEnv.apiUrl, json);
		EmbeddingResponse embeddingResponse = objectMapper.readValue(body, EmbeddingResponse.class);
		return new BaseVector(convertListToArray(embeddingResponse.embedding().values()));
	}

	List<BaseVector> sendBatch(String json) throws Exception {
		String body = execute(geminiEnv.batchApiUrl, json);
		EmbeddingBatchResponse embeddingBatchResponse = objectMapper.readValue(body, EmbeddingBatchResponse.class);
		return embeddingBatchResponse.embeddings().stream()
				.map(data -> new BaseVector(convertListToArray(data.values())))
				.toList();
	}

	private String execute(String url, String json) throws Exception {
		try {
			for (int attempt = 1; ; attempt++) {
				String key = geminiApiKeyService.nextApiKey();
				HttpResponse<String> httpResponse;
				try {
					httpResponse = getResponse(buildRequest(url, key, json));
				} catch (IOException iOException) {
					if (attempt == MAX_ATTEMPTS) throw iOException;
					Thread.sleep(RETRY_INTERVAL_MILLIS * attempt);
					continue;
				}
				System.out.println(httpResponse.body());
				int status = httpResponse.statusCode();
				if (status == 200) return httpResponse.body();
				long wait = retryDelay(httpResponse, RETRY_INTERVAL_MILLIS * attempt);
				if (status == 429) {
					geminiApiKeyService.rateLimit(key, Instant.now().plusMillis(Math.max(wait, MIN_RATE_LIMIT_MILLIS)));
					if (attempt == MAX_ATTEMPTS || wait > MAX_WAIT_MS) {
						throw new GlobalException(GlobalException.Type.TOO_MANY_REQUEST, EmbeddingExceptionMessage.GEMINI_RATE_LIMIT);
					}
				} else if (attempt == MAX_ATTEMPTS || wait > MAX_WAIT_MS
						|| (status != 408 && status != 500 && status != 502 && status != 503 && status != 504)) {
					throw new IOException(EmbeddingExceptionMessage.GEMINI_HTTP_ERROR.formatted(status));
				}
				Thread.sleep(wait);
			}
		} catch (InterruptedException interruptedException) {
			Thread.currentThread().interrupt();
			throw interruptedException;
		}
	}

	private static long retryDelay(HttpResponse<?> httpResponse, long fallback) {
		String value = httpResponse.headers().firstValue("Retry-After").orElse(null);
		if (value == null) return fallback;
		try {
			return Math.max(0, Math.multiplyExact(Long.parseLong(value), 1000L));
		} catch (ArithmeticException arithmeticException) {
			return Long.MAX_VALUE;
		} catch (NumberFormatException numberFormatException) {
			try {
				Instant until = ZonedDateTime.parse(value, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant();
				return Math.max(0, Duration.between(Instant.now(), until).toMillis());
			} catch (DateTimeParseException dateTimeParseException) {
				return fallback;
			}
		}
	}

	void ping() {
		for (String key : geminiApiKeyService.getKeyList()) {
			try {
				GeminiTextEmbeddingRequest geminiTextEmbeddingRequest = new GeminiTextEmbeddingRequest(
						GeminiConstant.Model.GEMINI_EMBEDDING_2.getName(),
						new GeminiTextEmbeddingRequest.Content(
								List.of(new GeminiTextEmbeddingRequest.Part("test"))
						),
						EMBEDDING_DIMENSION
				);

				String jsonBody = objectMapper.writeValueAsString(geminiTextEmbeddingRequest);
				HttpRequest httpRequest = buildRequest(geminiEnv.apiUrl, key, jsonBody);
				HttpResponse<String> httpResponse = getResponse(httpRequest);

				System.out.println("Gemini ping HTTP " + httpResponse.statusCode());
			} catch (Exception exception) {
				// intentionally ignored, matching prior behavior
			}
		}
	}

	private HttpRequest buildRequest(String url, String apiKey, String json) {
		return HttpRequest.newBuilder()
				.uri(URI.create(url))
				.timeout(REQUEST_TIMEOUT)
				.header("x-goog-api-key", apiKey)
				.header("Content-Type", "application/json")
				.POST(HttpRequest.BodyPublishers.ofString(json))
				.build();
	}

	private HttpResponse<String> getResponse(HttpRequest httpRequest) throws Exception {
		return httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
	}

	private static float[] convertListToArray(List<Float> floatList) {
		float[] floatArray = new float[floatList.size()];
		for (int index = 0; index < floatList.size(); index++) {
			floatArray[index] = floatList.get(index);
		}

		return floatArray;
	}

}
