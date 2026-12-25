package com.mezon.classmanagement.backend;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import java.util.List;

public final class TestActor {
	private TestActor() {}

	public static void login(long id) {
		var jwt = Jwt.withTokenValue("test").header("alg", "test").subject(Long.toString(id)).build();
		var context = SecurityContextHolder.createEmptyContext();
		context.setAuthentication(new JwtAuthenticationToken(jwt, List.of()));
		SecurityContextHolder.setContext(context);
	}

	public static void as(long id, Runnable action) {
		var previous = SecurityContextHolder.getContext();
		try {
			login(id);
			action.run();
		} finally {
			SecurityContextHolder.setContext(previous);
		}
	}
}
