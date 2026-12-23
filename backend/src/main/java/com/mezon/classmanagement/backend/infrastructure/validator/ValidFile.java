package com.mezon.classmanagement.backend.infrastructure.validator;

import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Target({
		ElementType.FIELD,
		ElementType.PARAMETER,
		ElementType.TYPE_USE
})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = ValidFileValidator.class)
@Documented
public @interface ValidFile {

	String message() default CommonExceptionMessage.INVALID_FILE;

	Class<?>[] groups() default {};

	Class<? extends Payload>[] payload() default {};

	String[] mime() default {};

	long maxSize() default Long.MAX_VALUE;
}