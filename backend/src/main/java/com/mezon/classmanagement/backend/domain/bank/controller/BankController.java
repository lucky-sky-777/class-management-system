package com.mezon.classmanagement.backend.domain.bank.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.security.annotation.Public;
import com.mezon.classmanagement.backend.domain.bank.dto.request.GetBankQrCodeRequestDto;
import com.mezon.classmanagement.backend.domain.bank.dto.response.vietqr.VietQrBankResponseDto;
import com.mezon.classmanagement.backend.domain.bank.service.BankService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Public
@RequestMapping("/api/public/banks")
@RestController
public class BankController {

	BankService bankService;

	@GetMapping
	public ResponseDTO<List<VietQrBankResponseDto>> getBankList() {
		List<VietQrBankResponseDto> response = bankService.getBankList();

		return ResponseDTO.<List<VietQrBankResponseDto>>builder()
				.success(true)
				.message("Get bank list successful")
				.data(response)
				.build();
	}

	@PostMapping(value = "/qrcode-image/{imageTypeName}",
			consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.IMAGE_PNG_VALUE)
	public ResponseEntity<byte[]> getQrCodeImage(@PathVariable String imageTypeName,
			@Valid @RequestBody GetBankQrCodeRequestDto request) {
		return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG)
				.header("Cache-Control", "private, no-store").body(bankService.image(imageTypeName, request));
	}
}
