package com.mezon.classmanagement.backend.config;

import jakarta.servlet.MultipartConfigElement;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

	@Bean
	ApplicationRunner checkMultipartConfig(MultipartConfigElement config) {
		return args -> {
			System.out.println("Max file size: "
					+ config.getMaxFileSize() / 1024 / 1024 + " MB");

			System.out.println("Max request size: "
					+ config.getMaxRequestSize() / 1024 / 1024 + " MB");
		};
	}

}
