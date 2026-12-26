package com.mezon.classmanagement.backend.infrastructure.validator;

import com.mezon.classmanagement.backend.common.util.FileTypeUtils;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.web.multipart.MultipartFile;


public class ValidFileValidator implements ConstraintValidator<ValidFile, MultipartFile> {

	private long maxSize;

	@Override
	public void initialize(ValidFile validFile) {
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
			FileTypeUtils.extension(FileTypeUtils.displayName(multipartFile.getOriginalFilename()));
			return true;
		} catch (Exception exception) {
			return false;
		}
	}
}
