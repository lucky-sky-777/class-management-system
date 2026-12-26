package com.mezon.classmanagement.backend.domain.bank.service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.URI;
import java.nio.ByteBuffer;
import java.time.Duration;
import javax.imageio.ImageIO;
import org.springframework.http.MediaType;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.bank.dto.request.GetBankQrCodeRequestDto;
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

	public byte[] image(String type, GetBankQrCodeRequestDto request) {
		var uri = getQrCodeUrl(type, request);
		if (!"https".equals(uri.getScheme()) || !"img.vietqr.io".equals(uri.getHost()) || uri.getPort() != -1) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST);
		}
		var response = vietQrWebClient.get().uri(uri).retrieve().toEntity(byte[].class)
				.block(Duration.ofSeconds(13));
		if (response == null || !response.getStatusCode().is2xxSuccessful()
				|| !MediaType.IMAGE_PNG.equals(response.getHeaders().getContentType())) {
			throw new GlobalException(GlobalException.Type.UNAVAILABLE);
		}
		byte[] body = response.getBody();
		if (body == null || body.length < 32 || body.length > 5242880
				|| ByteBuffer.wrap(body).getLong() != 0x89504e470d0a1a0aL) {
			throw new GlobalException(GlobalException.Type.UNAVAILABLE);
		}
		try (var in = ImageIO.createImageInputStream(new ByteArrayInputStream(body))) {
			var reader = ImageIO.getImageReadersByFormatName("png").next();
			try {
				reader.setInput(in);
				if ((long) reader.getWidth(0) * reader.getHeight(0) > 16000000 || reader.read(0) == null)
					throw new GlobalException(GlobalException.Type.UNAVAILABLE);
			} finally {
				reader.dispose();
			}
		} catch (IOException invalid) {
			throw new GlobalException(GlobalException.Type.UNAVAILABLE);
		}
		return body;
	}

	private URI getQrCodeUrl(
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

		return URI.create(BankQrCodeUrlGenerator.generate(
				BankQrCodeUrlGenerator.imageTypeMap.get(BankQrCodeUrlGenerator.normalizeImageTypeName(imageTypeName)),
				request.getBankCode(), request.getBankAccountNumber(), request.getBankAccountName(),
				request.getTransferAmount(), request.getTransferNote()
		));
	}

}
