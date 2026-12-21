package com.mezon.classmanagement.backend.infrastructure.embedding.dto.response;

import java.util.List;

public record EmbeddingBatchResponse(List<EmbeddingData> embeddings) {}