package com.mezon.classmanagement.backend.domain_document.main.document.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface DocumentRecommendationProjection extends DocumentDetailProjection {

	@JsonProperty("cosine_distance")
	Double getCosineDistance();

	@JsonProperty("cosine_similarity")
	Double getCosineSimilarity();

	@JsonProperty("membership")
	Double getMembership();

}
