package com.mezon.classmanagement.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.net.URI;
import java.util.List;

@Configuration
public class CorsConfig {

	private final List<String> allowedOrigins;

	public CorsConfig(@Value("${app.allowed-origins}") List<String> origins) {
		for (String value : origins) {
			URI origin = URI.create(value);
			boolean local = "http".equals(origin.getScheme())
					&& ("localhost".equals(origin.getHost()) || "127.0.0.1".equals(origin.getHost()));
			if ((!local && !"https".equals(origin.getScheme())) || origin.getHost() == null
					|| origin.getUserInfo() != null || !origin.getPath().isEmpty()
					|| origin.getQuery() != null || origin.getFragment() != null) {
				throw new IllegalArgumentException("Expected an exact HTTPS origin or HTTP loopback origin");
			}
		}
		allowedOrigins = List.copyOf(origins);
	}

	public boolean allows(String origin) {
		return origin != null && allowedOrigins.contains(origin);
	}

	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration corsConfiguration = new CorsConfiguration();

		corsConfiguration.setAllowedOrigins(allowedOrigins);
		corsConfiguration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
		corsConfiguration.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Refresh-Token", "Accept", "X-Requested-With"));
		corsConfiguration.setAllowCredentials(true);

		UrlBasedCorsConfigurationSource urlBasedCorsConfigurationSource = new UrlBasedCorsConfigurationSource();
		urlBasedCorsConfigurationSource.registerCorsConfiguration("/**", corsConfiguration);

		return urlBasedCorsConfigurationSource;
	}

}