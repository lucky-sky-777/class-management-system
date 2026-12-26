package com.mezon.classmanagement.backend.domain.bank.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.mezon.classmanagement.backend.common.annotation.DTO;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@DTO
public final class GetBankQrCodeRequestDto {

	@NotNull
	@Pattern(regexp="[A-Za-z0-9]{2,16}")
	@JsonProperty(value = "bank_code")
	String bankCode;

	@NotNull
	@Pattern(regexp="[0-9]{4,32}")
	@JsonProperty("account_number")
	String bankAccountNumber;

	@Pattern(regexp="[^\\p{Cc}]{0,100}")
	@JsonProperty("account_name")
	String bankAccountName;

	@Min(0)
	@Max(999999999999L)
	@JsonProperty("amount")
	Long transferAmount;

	@Pattern(regexp="[^\\p{Cc}]{0,140}")
	@JsonProperty("notes")
	String transferNote;

}
