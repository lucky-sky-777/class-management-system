package com.mezon.classmanagement.backend.domain.bank.service;

import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.bank.dto.request.GetBankQrCodeRequestDto;
import com.mezon.classmanagement.backend.domain.bank.dto.response.BankQrCodeUrlResponseDto;
import com.mezon.classmanagement.backend.domain.bank.dto.response.vietqr.VietQrBankListResponseDto;
import com.mezon.classmanagement.backend.domain.bank.dto.response.vietqr.VietQrBankResponseDto;
import com.mezon.classmanagement.backend.domain.bank.util.BankQrCodeUrlGenerator;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class BankService {

	WebClient vietQrWebClient;

	public List<VietQrBankResponseDto> getBankList() {
		VietQrBankListResponseDto vietQrBankListResponseDto = vietQrWebClient
				.get()
				.uri("/v2/banks")
				.retrieve()
				.bodyToMono(VietQrBankListResponseDto.class)
				.block();

		if (vietQrBankListResponseDto == null) {
			throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, CommonExceptionMessage.INTERNAL_SERVER_ERROR);
		}

		return vietQrBankListResponseDto.getData();
	}

	@Deprecated
	public BankQrCodeUrlResponseDto getQrCodeUrl(
			String imageTypeName,
			GetBankQrCodeRequestDto request
	) {
		if (!BankQrCodeUrlGenerator.isValidImageType(imageTypeName)) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, "Invalid image type");
		}
		if (request.getBankCode() == null) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, "Bank code cannot be null");
		}
		if (request.getBankAccountNumber() == null) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, "Account number cannot be null");
		}

		return BankQrCodeUrlResponseDto.builder()
				.bankQrCodeUrl(
						BankQrCodeUrlGenerator.generate(
								BankQrCodeUrlGenerator.imageTypeMap.get(BankQrCodeUrlGenerator.normalizeImageTypeName(imageTypeName)),
								request.getBankCode(),
								request.getBankAccountNumber(),
								request.getBankAccountName(),
								request.getTransferAmount(),
								request.getTransferNote()
						)
				)
				.build();
	}

}