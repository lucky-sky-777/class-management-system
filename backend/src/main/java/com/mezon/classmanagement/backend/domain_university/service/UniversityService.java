package com.mezon.classmanagement.backend.domain_university.service;

import com.mezon.classmanagement.backend.common.env.DlplEnv;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;

@Service
@RequiredArgsConstructor
public class UniversityService {

    private final DlplEnv dlplEnv;

    private final RestClient restClient = RestClient.create();

    public JsonNode getUniversities(
            String keyword,
            int page,
            int perPage
    ) {

        var uriBuilder = UriComponentsBuilder
                .fromUriString(dlplEnv.getApiUrl())
                .queryParam("page", page)
                .queryParam("per_page", perPage);

        if (keyword != null && !keyword.isBlank()) {
            uriBuilder.queryParam("q", keyword);
        }

        return restClient.get()
                .uri(uriBuilder.build().encode().toUri())
                .headers(headers ->
                        headers.setBearerAuth(dlplEnv.getApiKey())
                )
                .retrieve()
                .body(JsonNode.class);
    }
}