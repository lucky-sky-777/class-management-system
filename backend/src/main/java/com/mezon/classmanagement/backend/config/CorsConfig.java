package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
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
			URI uRI = URI.create(value);
			boolean local = "http".equals(uRI.getScheme())
					&& ("localhost".equals(uRI.getHost()) || "127.0.0.1".equals(uRI.getHost()));
			if ((!local && !"https".equals(uRI.getScheme())) || uRI.getHost() == null
					|| uRI.getUserInfo() != null || !uRI.getPath().isEmpty()
					|| uRI.getQuery() != null || uRI.getFragment() != null) {
				throw new IllegalArgumentException(CommonExceptionMessage.INVALID_ORIGIN);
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