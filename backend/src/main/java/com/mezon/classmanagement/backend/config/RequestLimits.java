package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.security.RateLimits;
import com.mezon.classmanagement.backend.common.security.TokenSecurity;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@RequiredArgsConstructor
@Configuration
public class RequestLimits implements WebMvcConfigurer, HandlerInterceptor {
    private final RateLimits limits;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).addPathPatterns("/api/**");
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if ("OPTIONS".equals(request.getMethod())) return true;
        String path = String.valueOf(request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE));
        String ip = request.getRemoteAddr();
        boolean post = "POST".equals(request.getMethod());
        if (path.startsWith("/api/auth/")) {
            response.setHeader("Cache-Control", "no-store");
            if (path.endsWith("/signup")) limits.take("signup", ip, 5, 3600);
            else if (post || path.endsWith("/callback") || path.endsWith("/password"))
                limits.take(path, ip, 30, 60);
        } else if (path.startsWith("/api/public/banks/qrcode")) {
            limits.take("qr", ip, 30, 60);
        } else if (post && (path.endsWith("/directories/{directoryId}/documents") || path.endsWith("/retry")
                || path.equals("/api/document-tags/extract"))) {
            limits.take("upload", TokenSecurity.requireActor().toString(), 5, 60);
        } else if (post && path.startsWith("/api/rag/")) {
            limits.take("rag", TokenSecurity.requireActor().toString(), 10, 60);
        } else if (path.equals("/api/search") || path.equals("/api/classes/suggestions")) {
            limits.take(path, TokenSecurity.requireActor().toString(), 60, 60);
        }
        return true;
    }
}
