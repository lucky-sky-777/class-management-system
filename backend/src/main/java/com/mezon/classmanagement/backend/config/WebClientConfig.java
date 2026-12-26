package com.mezon.classmanagement.backend.config;

import java.time.Duration;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

	@Bean(name = "vietQrWebClient")
	public WebClient vietQrWebClient() {
		var http = reactor.netty.http.client.HttpClient.create()
				.followRedirect(false)
				.option(io.netty.channel.ChannelOption.CONNECT_TIMEOUT_MILLIS, 3000)
				.responseTimeout(Duration.ofSeconds(10));
		return WebClient.builder()
				.clientConnector(new ReactorClientHttpConnector(http))
				.codecs(c -> c.defaultCodecs().maxInMemorySize(5242880))
				.baseUrl("https://api.vietqr.io")
				.build();
	}

	@Bean
	public RestClient restClient() {
		return RestClient.builder().build();
	}

	@Deprecated
	@Bean
	public RestTemplate restTemplate() {
		return new RestTemplate();
	}

}
