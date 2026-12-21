package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.custom.CustomAccessDeniedHandler;
import com.mezon.classmanagement.backend.common.exception.custom.CustomAuthenticationEntryPoint;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.boot.security.autoconfigure.web.servlet.PathRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@EnableWebSecurity
@EnableMethodSecurity
@Configuration
public class SecurityConfig {

	CustomAuthenticationEntryPoint customAuthenticationEntryPoint;
	CustomAccessDeniedHandler customAccessDeniedHandler;

	CorsConfig corsConfig;
	JwtConfig jwtConfig;

	@Bean
	public SecurityFilterChain filterChain(HttpSecurity httpSecurity) {
		httpSecurity
				.csrf(AbstractHttpConfigurer::disable)
				.cors(cors -> cors
						.configurationSource(
								corsConfig.corsConfigurationSource()
						)
				)
				.sessionManagement(session -> session
						.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
				)
				.exceptionHandling(exception -> exception
						.authenticationEntryPoint(customAuthenticationEntryPoint)
						.accessDeniedHandler(customAccessDeniedHandler)
				)
				.oauth2ResourceServer(oauth2 -> oauth2
						.authenticationEntryPoint(customAuthenticationEntryPoint)
						.jwt(jwt -> jwt
								.decoder(
										jwtConfig.accessTokenDecoder()
								)
						)
				)
				.authorizeHttpRequests(authorize -> authorize

						/// AuthController

						.requestMatchers(HttpMethod.POST, "/api/auth/signin").permitAll()
						.requestMatchers(HttpMethod.POST, "/api/auth/signup").permitAll()
						.requestMatchers(HttpMethod.POST, "/api/auth/signout").authenticated()
						.requestMatchers(HttpMethod.POST, "/api/auth/refresh").permitAll()
						.requestMatchers(HttpMethod.POST, "/api/auth/forgot-password").permitAll()
						.requestMatchers(HttpMethod.POST, "/api/auth/reset-password").permitAll()

						.requestMatchers(HttpMethod.GET, "/api/auth/user").authenticated()
						.requestMatchers(HttpMethod.GET, "/api/auth/state").authenticated()
						.requestMatchers(HttpMethod.PATCH, "/api/auth/password").authenticated()

						/// OAuthController

						.requestMatchers(HttpMethod.POST, "/api/auth/google/signin").permitAll()
						.requestMatchers(HttpMethod.POST, "/api/auth/mezon/signin").permitAll()

						.requestMatchers(HttpMethod.POST, "/api/auth/google/exchange").permitAll()
						.requestMatchers(HttpMethod.POST, "/api/auth/mezon/exchange").permitAll()

						.requestMatchers(HttpMethod.GET, "/api/auth/google/callback").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/auth/mezon/callback").permitAll()

						/// Public API endpoints (topics needed during registration step 3)

						.requestMatchers("/api/public/**").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/topics").permitAll()
						.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

						/// Require authentication for all remaining API routes
						.requestMatchers("/api/**").authenticated()

						// actuator & static assets
						.requestMatchers("/actuator/health", "/actuator/mappings").permitAll()
						.anyRequest().permitAll()
				);

		return httpSecurity.build();
	}

}