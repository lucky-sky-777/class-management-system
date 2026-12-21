package com.mezon.classmanagement.backend.domain.deprecated.fund.fundpayment.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain.deprecated.fund.fundpayment.entity.FundPayment;

import java.time.Instant;

@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface FundPaymentBaseProjection extends IdProjection {

	@JsonProperty("class_id")
	Long getClassId();

	@JsonProperty("fund_id")
	Long getFundId();

	@JsonProperty("proof_url")
	String getProofUrl();

	@JsonProperty("created_at")
	Instant getCreatedAt();

	@JsonProperty("status")
	FundPayment.Status getStatus();

}
