package com.mezon.classmanagement.backend.infrastructure.embedding.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mezon.classmanagement.backend.common.constant.GeminiConstant;
import com.mezon.classmanagement.backend.common.env.GeminiEnv;
import com.mezon.classmanagement.backend.infrastructure.api.key.service.GeminiApiKeyService;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.request.text.GeminiTextEmbeddingRequest;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.response.EmbeddingBatchResponse;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.response.EmbeddingData;
import com.mezon.classmanagement.backend.infrastructure.embedding.dto.response.EmbeddingResponse;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;

/**
 * Low-level HTTP client for Gemini embedding endpoints with API key rotation on rate limits/403.
 */
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class GeminiEmbeddingHttpClient {

	ObjectMapper objectMapper;
	HttpClient httpClient;
	GeminiEnv geminiEnv;
	GeminiApiKeyService geminiApiKeyService;

	BaseVector send(String json) throws Exception {
		String key = geminiApiKeyService.nextApiKey();

		HttpRequest request = buildRequest(geminiEnv.apiUrl, key, json);
		HttpResponse<String> response = getResponse(request);

		if (response.statusCode() == 200) {
			EmbeddingResponse embedResponse = objectMapper.readValue(response.body(), EmbeddingResponse.class);
			return new BaseVector(convertListToArray(embedResponse.embedding().values()));
		}
		if (response.statusCode() == HttpStatus.TOO_MANY_REQUESTS.value()) {
			geminiApiKeyService.rateLimit(key);
		}
		if (response.statusCode() == HttpStatus.FORBIDDEN.value()) {
			return send(json);
		}

		throw new RuntimeException(response.body());
	}

	List<BaseVector> sendBatch(String json) throws Exception {
		String key = geminiApiKeyService.nextApiKey();

		HttpRequest request = buildRequest(geminiEnv.batchApiUrl, key, json);
		HttpResponse<String> response = getResponse(request);

		if (response.statusCode() == 200) {
			EmbeddingBatchResponse batchResponse = objectMapper.readValue(response.body(), EmbeddingBatchResponse.class);
			List<BaseVector> vectorList = new ArrayList<>();
			for (EmbeddingData embeddingData : batchResponse.embeddings()) {
				vectorList.add(new BaseVector(convertListToArray(embeddingData.values())));
			}
			return vectorList;
		}
		if (response.statusCode() == HttpStatus.TOO_MANY_REQUESTS.value()) {
			geminiApiKeyService.rateLimit(key);
		}
		if (response.statusCode() == HttpStatus.FORBIDDEN.value()) {
			return sendBatch(json);
		}

		throw new RuntimeException(response.body());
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

				System.out.println(response.statusCode() + " (" + HttpStatus.valueOf(response.statusCode()).name() + "): " + key);
				if (response.statusCode() != 200) {
					System.out.println(response.body());
				}
			} catch (Exception e) {
				// intentionally ignored, matching prior behavior
			}
		}
	}

	private HttpRequest buildRequest(String url, String apiKey, String json) {
		return HttpRequest.newBuilder()
				.uri(URI.create(url + "?key=" + apiKey))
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
