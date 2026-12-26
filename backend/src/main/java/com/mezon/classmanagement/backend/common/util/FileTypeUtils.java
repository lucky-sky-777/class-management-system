package com.mezon.classmanagement.backend.common.util;

import java.text.Normalizer;
import java.util.Map;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

public final class FileTypeUtils {

	@Retention(RetentionPolicy.RUNTIME)
	@Target(ElementType.FIELD)
	public @interface Order {
		int value();
	}

	public static final class AllowedExtension {
		@Order(1) public static final String DOC = "doc";
		@Order(2) public static final String DOCX = "docx";
		@Order(3) public static final String PPT = "ppt";
		@Order(4) public static final String PPTX = "pptx";
		@Order(5) public static final String PDF = "pdf";
		@Order(6) public static final String TXT = "txt";
		@Order(7) public static final String PNG = "png";
		@Order(8) public static final String JPG = "jpg";
		@Order(9) public static final String JPEG = "jpeg";
		@Order(10) public static final String WEBP = "webp";
	}

	private static final Map<String,String> TYPES = Map.of(
			"doc", "application/msword",
			"docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			"ppt", "application/vnd.ms-powerpoint",
			"pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
			"pdf", "application/pdf", "txt", "text/plain",
			"png", "image/png", "jpg", "image/jpeg", "jpeg", "image/jpeg", "webp", "image/webp");
	public static final Set<String> ALLOWED_EXTENSION_SET = TYPES.keySet();
	public static final Set<String> ALLOWED_MIME_TYPE_SET = Set.copyOf(TYPES.values());

	public static String displayName(String raw) {
		if (raw == null) throw new GlobalException(GlobalException.Type.INVALID_REQUEST);
		String name = Normalizer.normalize(raw.replace('\\','/'), Normalizer.Form.NFC);
		name = name.substring(name.lastIndexOf('/') + 1).replaceAll("[\\p{Cc}\\p{Cf}]", "").strip();
		if (name.length() > 200 || name.lastIndexOf('.') <= 0) throw new GlobalException(GlobalException.Type.INVALID_REQUEST);
		return name;
	}

	public static String extension(String name) {
		String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
		if (!isValidExtension(ext)) throw new GlobalException(GlobalException.Type.UNSUPPORTED_MEDIA);
		return ext;
	}

	public static boolean isValidExtension(String extension) {
		return ALLOWED_EXTENSION_SET.contains(extension.toLowerCase(Locale.ROOT));
	}

	@SuppressWarnings({WarningConstant.BOOLEAN_METHOD_IS_ALWAYS_INVERTED})
	public static boolean isValidMimeType(String mimeType) {
		return ALLOWED_MIME_TYPE_SET.contains(mimeType.toLowerCase(Locale.ROOT));
	}

	public static void invalidExtension() {
		throw new GlobalException(
				GlobalException.Type.INVALID_REQUEST,
				CommonExceptionMessage.UNSUPPORTED_EXTENSION.formatted(String.join(", ", FileTypeUtils.ALLOWED_EXTENSION_SET))
		);
	}

	public static void invalidMimeType() {
		throw new GlobalException(
				GlobalException.Type.INVALID_REQUEST,
				CommonExceptionMessage.UNSUPPORTED_MIME_TYPE.formatted(String.join(", ", FileTypeUtils.ALLOWED_MIME_TYPE_SET))
		);
	}

	public static String getExtension(String mimeType) {
		if (!isValidMimeType(mimeType)) {
			invalidMimeType();
		}

		return TYPES.entrySet().stream().filter(e -> e.getValue().equals(mimeType))
				.map(Map.Entry::getKey).sorted().findFirst().orElseThrow();
	}

	public static String getMimeType(String extension) {
		if (!isValidExtension(extension)) {
			invalidExtension();
		}

		return TYPES.get(extension.toLowerCase(Locale.ROOT));
	}

	public static Set<String> getStringConstants(Class<?> clazz) {
		return Arrays.stream(clazz.getDeclaredFields())
				/* public */.filter(field -> Modifier.isPublic(field.getModifiers()))
				/* static */.filter(field -> Modifier.isStatic(field.getModifiers()))
				/* final  */.filter(field -> Modifier.isFinal(field.getModifiers()))
				/* String */.filter(field -> field.getType().equals(String.class))
				/* Order */.filter(field -> field.isAnnotationPresent(Order.class))
				.sorted(Comparator.comparingInt(
						field -> field.getAnnotation(Order.class).value()
				))
				.map(field -> {
					try {
						return (String) field.get(null);
					} catch (IllegalAccessException illegalAccessException) {
						throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR);
					}
				})
				.collect(Collectors.toCollection(LinkedHashSet::new));
	}

}
