package com.mezon.classmanagement.backend.domain.deprecated.fund.paymentaccount.projection;

import com.fasterxml.jackson.annotation.JsonProperty;

public interface PaymentAccountBankProjection {

	@JsonProperty("bank_code")
	String getBankCode();

	@JsonProperty("number")
	String getNumber();

	@JsonProperty("name")
	String getName();

}
