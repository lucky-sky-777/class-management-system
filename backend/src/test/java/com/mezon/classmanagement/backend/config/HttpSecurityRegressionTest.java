package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.custom.CustomAccessDeniedHandler;
import com.mezon.classmanagement.backend.common.exception.custom.CustomAuthenticationEntryPoint;
import com.mezon.classmanagement.backend.common.security.ClassSecurity;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.classuser.controller.ClassUserController;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.common.security.ClassResourceAccess;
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
		@Bean("ClassSecurity") ClassSecurity classSecurity() { return mock(ClassSecurity.class); }
		@Bean ClassResourceAccess resources() { return mock(ClassResourceAccess.class); }
		@Bean ClassUserService members() { return mock(ClassUserService.class); }
		@Bean AuthService auth() { return mock(AuthService.class); }
		@Bean JwtService tokens() { return mock(JwtService.class); }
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
		context.register(Fixture.class, SecurityConfig.class, Probe.class, ClassUserController.class,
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
	void accessSummaryRequiresAuthenticationAndClassVisibility() throws Exception {
		String url = "/api/classes/3/members/me/access";
		mvc.perform(get(url)).andExpect(status().isUnauthorized());
		mvc.perform(get(url).with(jwt())).andExpect(status().isForbidden());
		verifyNoInteractions(context.getBean(ClassUserService.class));
	}

	@Test
	void accessSummaryReflectsMembershipChanges() throws Exception {
		when(context.getBean(ClassSecurity.class).canViewClass(3L)).thenReturn(true);
		when(context.getBean(JwtService.class).extractUserIdFromAuthentication(any())).thenReturn(7L);
		var access = mock(ClassUserAccessProjection.class);
		when(access.getRole()).thenReturn(ClassRole.CLASS_MEMBER);
		when(access.getPermissions()).thenReturn(List.of(ClassPermission.MANAGE_DOCUMENT));
		when(context.getBean(ClassUserService.class).findAccessByClassIdAndUserId(3L, 7L))
				.thenReturn(access).thenReturn(null);
		String url = "/api/classes/3/members/me/access";
		mvc.perform(get(url).with(jwt())).andExpect(status().isOk())
				.andExpect(jsonPath("$.data.user_id").value(7))
				.andExpect(jsonPath("$.data.manage_document").value(true))
				.andExpect(jsonPath("$.data.class_admin").value(false))
				.andExpect(jsonPath("$.data.led_group_ids").isEmpty())
				.andExpect(jsonPath("$.data.manage_directory").value(false))
				.andExpect(jsonPath("$.data.manage_member").value(false));
		mvc.perform(get(url).with(jwt())).andExpect(status().isOk())
				.andExpect(jsonPath("$.data.user_id").doesNotExist())
				.andExpect(jsonPath("$.data.manage_document").value(false));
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
