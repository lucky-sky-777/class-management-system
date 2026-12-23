package com.mezon.classmanagement.backend.infrastructure.vector.entity.impl;

import com.mezon.classmanagement.backend.common.exception.message.EmbeddingExceptionMessage;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;

public class Vector1536 extends BaseVector {

	public static final int DIMENSION = 1536;

	public Vector1536() {
		super(new float[DIMENSION]);
	}

	public Vector1536(float[] values) {
		super(validatedCopy(values));
	}

	private static float[] validatedCopy(float[] values) {
		if (values == null || values.length != DIMENSION) {
			throw new IllegalArgumentException(EmbeddingExceptionMessage.EXPECTED_1536);
		}
		for (float value : values) {
			if (!Float.isFinite(value)) {
				throw new IllegalArgumentException(EmbeddingExceptionMessage.NON_FINITE_VALUES);
			}
		}

		return values.clone();
	}

}