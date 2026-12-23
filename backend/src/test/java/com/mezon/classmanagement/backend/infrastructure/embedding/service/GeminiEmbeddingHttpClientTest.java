package com.mezon.classmanagement.backend.infrastructure.embedding.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mezon.classmanagement.backend.common.env.GeminiEnv;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.infrastructure.api.key.service.GeminiApiKeyService;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.io.IOException;
import java.net.http.HttpClient;
import java.net.http.HttpHeaders;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class GeminiEmbeddingHttpClientTest {
	private final HttpClient http = mock(HttpClient.class);

	private GeminiEmbeddingHttpClient client() {
		var env = new GeminiEnv();
		env.apiKeyList = List.of("a", "b", "c");
		env.apiUrl = env.batchApiUrl = "https://example.invalid";
		return new GeminiEmbeddingHttpClient(new ObjectMapper().disable(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES), http, env, new GeminiApiKeyService(null, env));
	}

	@SuppressWarnings("unchecked")
	private HttpResponse<String> response(int status, String delay) {
		HttpResponse<String> response = mock(HttpResponse.class);
		when(response.statusCode()).thenReturn(status);
		when(response.headers()).thenReturn(HttpHeaders.of(Map.of("Retry-After", List.of(delay)), (k, v) -> true));
		when(response.body()).thenReturn("""
				{"embedding":{"values":[1]},"embeddings":[{"values":[1]}]}
				""");
		return response;
	}

	private void send(boolean batch) throws Exception {
		var client = client();
		if (batch) client.sendBatch("{}");
		else client.send("{}");
	}

	@ParameterizedTest
	@ValueSource(booleans = {true, false})
	void forbiddenIsPermanent(boolean batch) throws Exception {
		var forbidden = response(403, "0");
		when(http.<String>send(any(), any())).thenReturn(forbidden);
		assertThatThrownBy(() -> send(batch)).isInstanceOf(IOException.class).hasMessageContaining("403");
		verify(http).send(any(HttpRequest.class), any());
	}

	@ParameterizedTest
	@ValueSource(booleans = {true, false})
	void rateLimitIsBounded(boolean batch) throws Exception {
		var limited = response(429, "0");
		when(http.<String>send(any(), any())).thenReturn(limited);
		assertThatThrownBy(() -> send(batch)).isInstanceOf(GlobalException.class);
		verify(http, times(3)).send(any(), any());
	}

	@ParameterizedTest
	@ValueSource(booleans = {true, false})
	void longRetryAfterStopsImmediately(boolean batch) throws Exception {
		var limited = response(429, "120");
		when(http.<String>send(any(), any())).thenReturn(limited);
		assertThatThrownBy(() -> send(batch)).isInstanceOf(GlobalException.class);
		verify(http).send(any(), any());
	}

	@ParameterizedTest
	@ValueSource(booleans = {true, false})
	void temporaryErrorCanRecover(boolean batch) throws Exception {
		var unavailable = response(503, "0");
		var ok = response(200, "0");
		when(http.<String>send(any(), any())).thenReturn(unavailable).thenReturn(ok);
		var client = client();
		assertThat((batch ? client.sendBatch("{}").getFirst() : client.send("{}")).getValues()).containsExactly(1f);
		verify(http, times(2)).send(any(), any());
	}
}
