package com.mezon.classmanagement.backend.domain.interest.topic.dto.response;

import lombok.AccessLevel;
import lombok.Builder;
import lombok.Data;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TopicIdResponse {
    Long topicId;
}
