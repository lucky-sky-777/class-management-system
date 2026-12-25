package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.custom.CustomAccessDeniedHandler;
import com.mezon.classmanagement.backend.common.exception.custom.CustomAuthenticationEntryPoint;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.type.filter.AnnotationTypeFilter;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockServletContext;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import java.nio.charset.StandardCharsets;
import java.util.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.webAppContextSetup;

class AuthorizationRoutesTest {
	private enum Policy {
		PUBLIC, AUTH, SELF, VISIBLE, MEMBER, ADMIN_OR_OWNER, OWNER, CLASS_READ, JOIN, MANAGE_MEMBER,
		MANAGE_DIRECTORY, DIRECTORY_ITEM, DOCUMENT_ITEM, DOCUMENT_READ, SELF_CLASS, SELF_DOCUMENT, CATALOG
	}

	// Stop after Spring Security and route resolution, before parameter binding or business logic.
	@Configuration
	static class Boundary implements WebMvcConfigurer {
		@Override
		public void addInterceptors(InterceptorRegistry registry) {
			registry.addInterceptor(new HandlerInterceptor() {
				@Override
				public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
					response.setStatus(204);
					return false;
				}
			});
		}
	}

	@Test
	void everyMvcRouteHasAnExplicitPolicyAndAuthenticationBoundary() throws Exception {
		var policies = new LinkedHashMap<String, Policy>();
		var file = new ClassPathResource("authorization-routes.txt").getContentAsString(StandardCharsets.UTF_8);
		for (String line : file.lines().filter(s -> !s.isBlank() && !s.startsWith("#")).toList()) {
			String[] parts = line.split(" ", 2);
			assertThat(policies.put(parts[1], Policy.valueOf(parts[0]))).as(line).isNull();
		}
		try (var context = new AnnotationConfigWebApplicationContext()) {
			context.setServletContext(new MockServletContext());
			context.register(HttpSecurityRegressionTest.Fixture.class, SecurityConfig.class, Boundary.class,
					CustomAccessDeniedHandler.class, CustomAuthenticationEntryPoint.class);
			var scanner = new ClassPathScanningCandidateComponentProvider(false);
			scanner.addIncludeFilter(new AnnotationTypeFilter(RestController.class));
			var dependencies = new HashSet<Class<?>>();
			for (var candidate : scanner.findCandidateComponents("com.mezon.classmanagement.backend")) {
				Class<?> type = Class.forName(candidate.getBeanClassName());
				if (type.getEnclosingClass() != null) continue;
				context.register(type);
				for (var constructor : type.getDeclaredConstructors()) {
					dependencies.addAll(Arrays.asList(constructor.getParameterTypes()));
				}
			}
			context.addBeanFactoryPostProcessor(factory -> {
				for (var dependency : dependencies) {
					if (factory.getBeanNamesForType(dependency).length == 0) {
						factory.registerSingleton(dependency.getName(), mock(dependency));
					}
				}
			});
			context.refresh();
			var mappings = context.getBean(RequestMappingHandlerMapping.class);
			var actual = new ArrayList<String>();
			var contentTypes = new HashMap<String, MediaType>();
			for (var mapping : mappings.getHandlerMethods().keySet()) {
				assertThat(mapping.getMethodsCondition().getMethods()).as(mapping.toString()).isNotEmpty();
				for (var method : mapping.getMethodsCondition().getMethods()) {
					for (String path : mapping.getPatternValues()) {
						String key = method + " " + path;
						actual.add(key);
						contentTypes.put(key, mapping.getConsumesCondition().getConsumableMediaTypes().stream()
								.findFirst().orElse(MediaType.APPLICATION_JSON));
					}
				}
			}
			assertThat(actual).containsExactlyInAnyOrderElementsOf(policies.keySet());
			var mvc = webAppContextSetup(context).apply(springSecurity()).build();
			for (var entry : policies.entrySet()) {
				String[] route = entry.getKey().split(" ", 2);
				var method = HttpMethod.valueOf(route[0]);
				for (String provider : route[1].contains("{provider}") ? List.of("google", "mezon", "unknown") : List.of("")) {
					String path = route[1].replace("{provider}", provider).replaceAll("\\{[^}]+}", "1");
					boolean open = entry.getValue() == Policy.PUBLIC && !provider.equals("unknown");
					var contentType = contentTypes.get(entry.getKey());
					assertThat(mvc.perform(request(method, path).contentType(contentType)).andReturn().getResponse().getStatus())
							.as("anonymous %s %s", method, path).isEqualTo(open ? 204 : 401);
					assertThat(mvc.perform(request(method, path).contentType(contentType).with(jwt())).andReturn().getResponse().getStatus())
							.as("authenticated %s %s", method, path).isEqualTo(204);
				}
			}
		}
	}
}
