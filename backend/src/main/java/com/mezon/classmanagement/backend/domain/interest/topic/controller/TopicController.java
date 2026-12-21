package com.mezon.classmanagement.backend.domain.interest.topic.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.request.CreateTopicRequest;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.request.UpdateTopicRequest;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.response.TopicIdResponse;
import com.mezon.classmanagement.backend.domain.interest.topic.dto.response.TopicResponse;
import com.mezon.classmanagement.backend.domain.interest.topic.projection.TopicProjection;
import com.mezon.classmanagement.backend.domain.interest.topic.service.TopicService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@SuppressWarnings({WarningConstant.UNUSED})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RestController
@RequestMapping("/api/topics")
@RequiredArgsConstructor
public class TopicController {

    TopicService topicService;

    @GetMapping
    public ResponseDTO<List<TopicProjection>> getAllTopics() {
        List<TopicProjection> response = topicService.getAllTopics();
        return ResponseDTO.ok("Get topic list successful", response);
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @PostMapping
    public ResponseEntity<TopicResponse> createTopic(
            @Valid @RequestBody CreateTopicRequest request
    ) {
        TopicResponse response = topicService.createTopic(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @PatchMapping("/{id}")
    public ResponseEntity<TopicResponse> updateTopic(
            @PathVariable("id") Long id,
            @Valid @RequestBody UpdateTopicRequest request
    ) {
        TopicResponse response = topicService.updateTopic(id, request);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("@TokenSecurity.isValid()")
    @DeleteMapping("/{id}")
    public ResponseEntity<TopicIdResponse> deleteTopic(
            @PathVariable("id") Long id
    ) {
        TopicIdResponse response = topicService.deleteTopic(id);
        return ResponseEntity.ok(response);
    }
}