package com.mezon.classmanagement.backend.domain.deprecated.fund.paymentaccount.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.mezon.classmanagement.backend.common.projection.CreatorSummaryProjection;
import com.mezon.classmanagement.backend.common.projection.FormattedCreatedAtProjection;
import com.mezon.classmanagement.backend.common.projection.IdProjection;

@JsonPropertyOrder(value = {
		"id",
		"class_id",
		"bank_code",
		"number",
		"name",
		"qr_code_url",
		"creator_user_id",
		"creator_display_name",
		"creator_avatar_url",
		"created_at"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface PaymentAccountDetailProjection
		extends IdProjection, PaymentAccountBankProjection, CreatorSummaryProjection, FormattedCreatedAtProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("qr_code_url")
	String getQrCodeUrl();

}
