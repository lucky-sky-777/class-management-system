package com.mezon.classmanagement.backend.domain.deprecated.fund.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"type",
		"amount",
		"title",
		"description",
		"created_at",
		"creator_user_id"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface FundDetailProjection extends FundBaseProjection {

	@JsonProperty("qr_code_url")
	String getQrCodeUrl();

}
