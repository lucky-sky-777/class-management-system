package com.mezon.classmanagement.backend.domain.auth.oauth2.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.GoogleUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.env.GoogleEnv;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class GoogleOAuthService {

	GoogleEnv googleEnv;

	public String exchangeCodeForToken(String code, String verifier) {
		RestTemplate restTemplate = new RestTemplate();
		HttpHeaders httpHeaders = new HttpHeaders();
		httpHeaders.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

		MultiValueMap<String, String> multiValueMap = new LinkedMultiValueMap<>();
		multiValueMap.add("grant_type", "authorization_code");
		multiValueMap.add("code", code);
		multiValueMap.add("code_verifier", verifier);
		multiValueMap.add("client_id", googleEnv.CLIENT_ID);
		multiValueMap.add("client_secret", googleEnv.CLIENT_SECRET);
		multiValueMap.add("redirect_uri", googleEnv.REDIRECT_URI);

		HttpEntity<MultiValueMap<String, String>> httpEntity = new HttpEntity<>(multiValueMap, httpHeaders);

		ResponseEntity<Map> responseEntity = restTemplate.postForEntity(
				googleEnv.TOKEN_URL,
				httpEntity,
				Map.class
		);

		if (responseEntity.getStatusCode().is2xxSuccessful() && responseEntity.getBody() != null) {
			return (String) responseEntity.getBody().get("access_token");
		}

		throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.GOOGLE_SIGN_IN_FAILED);
	}

	public GoogleUser getUserInfo(String accessToken) {
		RestTemplate restTemplate = new RestTemplate();
		HttpHeaders httpHeaders = new HttpHeaders();
		httpHeaders.setBearerAuth(accessToken);

		HttpEntity<String> httpEntity = new HttpEntity<>(httpHeaders);

		ResponseEntity<GoogleUser> responseEntity = restTemplate.exchange(
				googleEnv.USER_INFO_URL,
				HttpMethod.GET,
				httpEntity,
				GoogleUser.class
		);

		return responseEntity.getBody();
	}

}
