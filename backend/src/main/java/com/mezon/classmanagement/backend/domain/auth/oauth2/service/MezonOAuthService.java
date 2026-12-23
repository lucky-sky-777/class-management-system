package com.mezon.classmanagement.backend.domain.auth.oauth2.service;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.MezonUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.env.MezonEnv;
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
import java.util.UUID;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class MezonOAuthService {

	MezonEnv mezonEnv;

	public String exchangeCodeForToken(String code, String state) {
		RestTemplate restTemplate = new RestTemplate();
		HttpHeaders httpHeaders = new HttpHeaders();
		httpHeaders.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

		MultiValueMap<String, String> multiValueMap = new LinkedMultiValueMap<>();
		multiValueMap.add("grant_type", "authorization_code");
		multiValueMap.add("code", code);
		multiValueMap.add("state", state);
		multiValueMap.add("client_id", mezonEnv.CLIENT_ID);
		multiValueMap.add("client_secret", mezonEnv.CLIENT_SECRET);
		multiValueMap.add("redirect_uri", mezonEnv.REDIRECT_URI);

		HttpEntity<MultiValueMap<String, String>> httpEntity = new HttpEntity<>(multiValueMap, httpHeaders);

		ResponseEntity<Map> responseEntity = restTemplate.postForEntity(
				mezonEnv.TOKEN_URL,
				httpEntity,
				Map.class
		);

		if (responseEntity.getStatusCode().is2xxSuccessful() && responseEntity.getBody() != null) {
			return (String) responseEntity.getBody().get("access_token");
		}

		throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.MEZON_SIGN_IN_FAILED);
	}

	public MezonUser getUserInfo(String accessToken) {
		RestTemplate restTemplate = new RestTemplate();
		HttpHeaders httpHeaders = new HttpHeaders();
		httpHeaders.setBearerAuth(accessToken);

		HttpEntity<String> httpEntity = new HttpEntity<>(httpHeaders);

		ResponseEntity<MezonUser> responseEntity = restTemplate.exchange(
				mezonEnv.USER_INFO_URL,
				HttpMethod.GET,
				httpEntity,
				MezonUser.class
		);

		return responseEntity.getBody();
	}

	public String generate11CharState() {
		return UUID.randomUUID().toString().replace("-", "").substring(0, 11);
	}

}