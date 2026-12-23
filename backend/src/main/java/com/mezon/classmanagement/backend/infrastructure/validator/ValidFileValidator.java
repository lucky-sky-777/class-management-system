package com.mezon.classmanagement.backend.infrastructure.validator;

import com.mezon.classmanagement.backend.common.util.FileTypeUtils;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.web.multipart.MultipartFile;

import java.util.Set;

public class ValidFileValidator implements ConstraintValidator<ValidFile, MultipartFile> {

	private Set<String> allowedMime;
	private long maxSize;

	@Override
	public void initialize(ValidFile validFile) {
		allowedMime = FileTypeUtils.ALLOWED_MIME_TYPE_SET;
		maxSize = validFile.maxSize();
	}

	@Override
	public boolean isValid(
			MultipartFile multipartFile,
			ConstraintValidatorContext constraintValidatorContext
	) {
		if (multipartFile == null || multipartFile.isEmpty()) {
			return false;
		}

		if (multipartFile.getSize() > maxSize) {
			return false;
		}

		try {
			return allowedMime.isEmpty()
					|| allowedMime.contains(FileUtils.detectMimeTypeFromMultipartFile(multipartFile));
		} catch (Exception exception) {
			return false;
		}
	}
}