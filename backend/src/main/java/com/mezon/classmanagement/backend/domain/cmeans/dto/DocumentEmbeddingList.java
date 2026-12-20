package com.mezon.classmanagement.backend.domain.cmeans.dto;

import java.util.List;

public record DocumentEmbeddingList(
		List<Long> idList,
		List<float[]> embeddingList
) {
}