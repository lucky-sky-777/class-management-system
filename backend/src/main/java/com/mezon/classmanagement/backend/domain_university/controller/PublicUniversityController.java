package com.mezon.classmanagement.backend.domain_university.controller;

import tools.jackson.databind.JsonNode;
import com.mezon.classmanagement.backend.domain_university.service.UniversityService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/universities")
@RequiredArgsConstructor
public class PublicUniversityController {

    private final UniversityService universityService;

    @GetMapping
    public JsonNode getUniversities(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int perPage
    ) {

        return universityService.getUniversities(
                keyword,
                Math.max(1, Math.min(page, 5)),
                Math.max(1, Math.min(perPage, 10))
        );
    }
}