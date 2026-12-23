package com.mezon.classmanagement.backend.domain.interest.topic.dto.request;

import com.mezon.classmanagement.backend.common.exception.message.InterestExceptionMessage;
import jakarta.validation.constraints.NotBlank;
import lombok.AccessLevel;
import lombok.Data;
import lombok.experimental.FieldDefaults;

@Data
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreateTopicRequest {

    @NotBlank(message = InterestExceptionMessage.BLANK_TOPIC_NAME)
    String name;
    @NotBlank(message = InterestExceptionMessage.BLANK_SLUG)
    String slug;
}