package com.mezon.classmanagement.backend.domain.rag.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.exception.message.RecommendationExceptionMessage;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class RagAskRequestDto {
    @NotBlank(message = RecommendationExceptionMessage.EMPTY_QUESTION)
    @JsonProperty("question")
    String question;

    private boolean useHyde;
}
