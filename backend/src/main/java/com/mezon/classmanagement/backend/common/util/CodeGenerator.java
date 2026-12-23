package com.mezon.classmanagement.backend.common.util;

import java.security.SecureRandom;

public final class CodeGenerator {

	private static final SecureRandom RANDOM = new SecureRandom();
	private static final String CHARACTERS = "ABCDEFGHJKMNPQRSTUVWXYZ123456789";
	//private static final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

	public static String generate(int length) {
		StringBuilder stringBuilder = new StringBuilder(length);

		for (int index = 0; index < length; index++) {
			stringBuilder.append(
					CHARACTERS.charAt(
							RANDOM.nextInt(CHARACTERS.length())
					)
			);
		}

		return stringBuilder.toString();
	}

}