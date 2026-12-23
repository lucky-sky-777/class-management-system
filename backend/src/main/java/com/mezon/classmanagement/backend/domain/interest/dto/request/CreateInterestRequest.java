package com.mezon.classmanagement.backend.domain.interest.dto.request;

import com.mezon.classmanagement.backend.common.exception.message.InterestExceptionMessage;
import jakarta.validation.constraints.NotEmpty;
import lombok.AccessLevel;
import lombok.Data;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreateInterestRequest {
    @NotEmpty(message = InterestExceptionMessage.EMPTY_INTERESTS)
    List<Long> topicIds;
}
