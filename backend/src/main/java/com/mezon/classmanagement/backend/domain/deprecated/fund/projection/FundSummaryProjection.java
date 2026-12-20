package com.mezon.classmanagement.backend.domain.deprecated.fund.projection;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder(value = {
		"balance",
		"total_income",
		"total_expense"
})
@JsonInclude(value = JsonInclude.Include.NON_NULL)
public interface FundSummaryProjection {

	@JsonProperty("balance")
	Long getBalance();

	@JsonProperty("total_income")
	Long getTotalIncome();

	@JsonProperty("total_expense")
	Long getTotalExpense();

}
