package com.mezon.classmanagement.backend.domain.bank.util;

import org.springframework.web.util.UriComponentsBuilder;
import com.mezon.classmanagement.backend.common.util.EnumUtils;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public final class BankQrCodeUrlGenerator {

	private static final String BASE_URL = "https://img.vietqr.io/image";

	private static final String GENERATE_WITH_NO_INFO_SUFFIX = "compact";
	private static final String GENERATE_WITH_BASIC_INFO_SUFFIX = "compact2";
	private static final String GENERATE_WITH_FULL_INFO_SUFFIX = "print";
	private static final String GENERATE_WITH_QR_ONLY = "qr_only";

	@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
	@Getter
	@AllArgsConstructor
	public enum ImageType {

		FULL_INFO(GENERATE_WITH_FULL_INFO_SUFFIX),
		BASIC_INFO(GENERATE_WITH_BASIC_INFO_SUFFIX),
		NO_INFO(GENERATE_WITH_NO_INFO_SUFFIX),
		QR_ONLY(GENERATE_WITH_QR_ONLY);

		String suffix;

	}

	public static Map<String, ImageType> imageTypeMap = new HashMap<>();

	static {
		for (ImageType imageType : EnumUtils.toList(ImageType.class)) {
			imageTypeMap.put(normalizeImageTypeName(imageType.name()), imageType);
		}
	}


	private static final String INFO_AMOUNT = "amount";
	private static final String INFO_NOTE = "addInfo";
	private static final String INFO_ACCOUNT_NAME = "accountName";

	public static boolean isValidImageType(String imageTypeName) {
		return imageTypeMap.containsKey(normalizeImageTypeName(imageTypeName));
	}

	public static String normalizeImageTypeName(String imageTypeName) {
		return imageTypeName
				.replace("_", "-")
				.replace(" ", "")
				.toLowerCase(Locale.ROOT);
	}

	public static String generate(
			ImageType imageType,
			String bankCode,
			String accountNumber,
			String accountName,
			Long amount,
			String notes
	) {
		if (bankCode == null || accountNumber == null) {
			return "";
		}

		var uri = UriComponentsBuilder.fromUriString(BASE_URL)
				.pathSegment(bankCode + "-" + accountNumber + "-" + imageType.getSuffix() + ".png");
		var values = new HashMap<String, Object>();
		if (accountName != null) {
			uri.queryParam(INFO_ACCOUNT_NAME, "{name}");
			values.put("name", accountName);
		}
		if (amount != null) uri.queryParam(INFO_AMOUNT, amount);
		if (notes != null) {
			uri.queryParam(INFO_NOTE, "{notes}");
			values.put("notes", notes);
		}
		return uri.encode().buildAndExpand(values).toUriString();
	}
}
