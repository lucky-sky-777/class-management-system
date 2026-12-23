package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.custom.CustomAccessDeniedHandler;
import com.mezon.classmanagement.backend.common.exception.custom.CustomAuthenticationEntryPoint;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class HttpSecurityRegressionTest {
	private final AnnotationConfigWebApplicationContext context = new AnnotationConfigWebApplicationContext();
	private MockMvc mvc;

	@Configuration
	@EnableWebMvc
	static class Fixture {
		@Bean CorsConfig corsConfig() { return new CorsConfig(List.of("https://class.test")); }
		@Bean JwtConfig jwtConfig() {
			JwtConfig config = mock(JwtConfig.class);
			when(config.accessTokenDecoder()).thenReturn(mock(JwtDecoder.class));
			return config;
		}
	}

	@RestController
	static class Probe {
		@GetMapping({"/api/probe", "/api/public/probe", "/actuator/health", "/actuator/mappings"})
		String read() { return "ok"; }

		@PostMapping({"/api/auth/forgot-password", "/api/auth/signin", "/api/auth/reset-password"})
		String submit() { return "ok"; }
	}

	@BeforeEach
	void init() {
		context.setServletContext(new MockServletContext());
		context.register(Fixture.class, SecurityConfig.class, Probe.class,
				CustomAccessDeniedHandler.class, CustomAuthenticationEntryPoint.class);
		context.refresh();
		mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
	}

	@AfterEach
	void close() { context.close(); }

	@Test
	void requiresAuthenticationUnlessExplicitlyPublic() throws Exception {
		mvc.perform(get("/api/probe")).andExpect(status().isUnauthorized());
		mvc.perform(get("/api/probe").with(jwt())).andExpect(status().isOk());
		mvc.perform(get("/api/public/probe")).andExpect(status().isOk());
		mvc.perform(post("/api/auth/signin")).andExpect(status().isOk());
		mvc.perform(post("/api/auth/reset-password")).andExpect(status().isOk());
		mvc.perform(get("/actuator/health")).andExpect(status().isOk());
		mvc.perform(get("/actuator/mappings").with(jwt())).andExpect(status().isForbidden());
	}

	@Test
	void acceptsOnlyConfiguredOrigins() throws Exception {
		for (String origin : List.of("https://class.test", "https://other.test")) {
			boolean allowed = origin.equals("https://class.test");
			mvc.perform(options("/api/probe").header("Origin", origin)
					.header("Access-Control-Request-Method", "GET")
					.header("Access-Control-Request-Headers", "authorization"))
					.andExpect(allowed ? status().isOk() : status().isForbidden());
		}
	}
}
