package com.mezon.classmanagement.backend.domain_document.main.history.search_history.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.constant.DateTimeConstant;

import java.time.Instant;

public interface SearchHistoryResponseDto {

    @JsonProperty("id")
    Long getId();

    @JsonProperty("search_query")
    String getSearchQuery();

    @JsonFormat(
            pattern = DateTimeConstant.PATTERN_FULL_DATETIME,
            timezone = DateTimeConstant.TIMEZONE
    )
    @JsonProperty("searched_at")
    Instant getSearchedAt();

}