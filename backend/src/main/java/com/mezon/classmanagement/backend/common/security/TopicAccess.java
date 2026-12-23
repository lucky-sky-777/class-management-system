package com.mezon.classmanagement.backend.common.security;

import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component("TopicAccess")
public class TopicAccess {
	private final Set<Long> managers;
	private final AuthService auth;
	private final JwtService tokens;

	public TopicAccess(@Value("${APP_CATALOG_MANAGER_IDS:}") Set<Long> managers,
					   AuthService auth, JwtService tokens) {
		this.managers = managers;
		this.auth = auth;
		this.tokens = tokens;
	}

	public boolean canManage() {
		return !managers.isEmpty() && managers.contains(tokens.extractUserIdFromAuthentication(auth.getAuthentication()));
	}
}
