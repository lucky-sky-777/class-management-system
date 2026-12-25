package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.custom.CustomAccessDeniedHandler;
import com.mezon.classmanagement.backend.common.exception.custom.CustomAuthenticationEntryPoint;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import jakarta.servlet.DispatcherType;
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
				// API credentials are explicit bearer / refresh headers. OAuth callbacks use the client origin as state.
				.csrf(AbstractHttpConfigurer::disable)
				.cors(cors -> cors.configurationSource(corsConfig.corsConfigurationSource()))
				.sessionManagement(session -> session
						.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
				)
				.exceptionHandling(exception -> exception
						.authenticationEntryPoint(customAuthenticationEntryPoint)
						.accessDeniedHandler(customAccessDeniedHandler)
				)
				.oauth2ResourceServer(oauth2 -> oauth2
						.authenticationEntryPoint(customAuthenticationEntryPoint)
						.jwt(jwt -> jwt.decoder(jwtConfig.accessTokenDecoder())))
				.authorizeHttpRequests(authorize -> authorize
						.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
						.requestMatchers(HttpMethod.POST, "/api/auth/signin", "/api/auth/signup",
								"/api/auth/refresh", "/api/auth/forgot-password", "/api/auth/reset-password",
								"/api/auth/google/signin", "/api/auth/mezon/signin",
								"/api/auth/google/exchange", "/api/auth/mezon/exchange").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/auth/google/callback", "/api/auth/mezon/callback",
								"/api/public/weeks", "/api/public/universities", "/api/public/banks",
								"/api/public/banks/qrcode-url", "/api/public/banks/qrcode-image/{imageTypeName}",
								"/api/public/banks/qrcode-image2", "/actuator/health").permitAll()
						.requestMatchers("/actuator/**").denyAll()
						.anyRequest().authenticated()
				);

		return httpSecurity.build();
	}

}
