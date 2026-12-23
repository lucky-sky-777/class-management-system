package com.mezon.classmanagement.backend.common.security.encryption;

import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

import java.nio.ByteBuffer;
import java.security.SecureRandom;
import java.util.Base64;

public final class AesEncryptionService {

	private static final String ALGORITHM = "AES/GCM/NoPadding";
	private static final int IV_LENGTH = 12;
	private static final int TAG_LENGTH = 128;
	private static final int KEY_LENGTH = 32;

	private final SecretKeySpec secretKey;
	private final SecureRandom secureRandom = new SecureRandom();

	public AesEncryptionService(String base64Key) {
		byte[] key = Base64.getDecoder().decode(base64Key);

		if (key.length != KEY_LENGTH) {
			throw new IllegalArgumentException(
					CommonExceptionMessage.INVALID_KEY_LENGTH
			);
		}

		this.secretKey = new SecretKeySpec(key, "AES");
	}

	public String encrypt(String plaintext) {
		try {
			byte[] initializationVector = new byte[IV_LENGTH];
			secureRandom.nextBytes(initializationVector);

			Cipher cipher = Cipher.getInstance(ALGORITHM);
			cipher.init(
					Cipher.ENCRYPT_MODE,
					secretKey,
					new GCMParameterSpec(TAG_LENGTH, initializationVector)
			);

			byte[] ciphertext = cipher.doFinal(
					plaintext.getBytes(java.nio.charset.StandardCharsets.UTF_8)
			);

			// Format: IV (12 bytes) + ciphertext + authentication tag
			byte[] result = ByteBuffer
					.allocate(initializationVector.length + ciphertext.length)
					.put(initializationVector)
					.put(ciphertext)
					.array();

			return Base64.getEncoder().encodeToString(result);

		} catch (Exception exception) {
			throw new IllegalStateException(CommonExceptionMessage.ENCRYPTION_FAILED, exception);
		}
	}

	public String decrypt(String encryptedText) {
		try {
			byte[] data = Base64.getDecoder().decode(encryptedText);

			if (data.length < IV_LENGTH + TAG_LENGTH / 8) {
				throw new IllegalArgumentException(
						CommonExceptionMessage.INVALID_ENCRYPTED_DATA
				);
			}

			ByteBuffer byteBuffer = ByteBuffer.wrap(data);

			byte[] initializationVector = new byte[IV_LENGTH];
			byteBuffer.get(initializationVector);

			byte[] ciphertext = new byte[byteBuffer.remaining()];
			byteBuffer.get(ciphertext);

			Cipher cipher = Cipher.getInstance(ALGORITHM);
			cipher.init(
					Cipher.DECRYPT_MODE,
					secretKey,
					new GCMParameterSpec(TAG_LENGTH, initializationVector)
			);

			byte[] plaintext = cipher.doFinal(ciphertext);

			return new String(
					plaintext,
					java.nio.charset.StandardCharsets.UTF_8
			);

		} catch (Exception exception) {
			throw new IllegalStateException(
					CommonExceptionMessage.DECRYPTION_FAILED, exception
			);
		}
	}
}