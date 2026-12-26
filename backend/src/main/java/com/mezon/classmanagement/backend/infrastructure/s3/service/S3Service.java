package com.mezon.classmanagement.backend.infrastructure.s3.service;

import java.util.Set;
import com.mezon.classmanagement.backend.common.constant.DocumentMetadataKey;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.DirectoryExceptionMessage;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.config.s3.S3Config;
import com.mezon.classmanagement.backend.domain.directory.entity.Directory;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import dev.langchain4j.data.document.Metadata;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.CopyObjectRequest;
import software.amazon.awssdk.services.s3.model.CreateBucketRequest;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadBucketRequest;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Request;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;
import software.amazon.awssdk.services.s3.model.S3Object;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.time.Duration;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class S3Service {

	S3Client s3Client;
	S3Presigner s3Presigner;

	private boolean bucketNotExists(String bucketName) {
		return !bucketExists(bucketName);
	}

	public boolean bucketExists(String bucketName) {
		try {
			s3Client.headBucket(
					HeadBucketRequest.builder()
							.bucket(bucketName)
							.build()
			);

			return true;
		} catch (S3Exception s3Exception) {
			if (s3Exception.statusCode() == 404) {
				return false;
			}

			throw s3Exception;
		}
	}

	private void makeBucket(String bucketName) {
		s3Client.createBucket(
				CreateBucketRequest.builder()
						.bucket(bucketName)
						.build()
		);
	}

	private void makeIfBucketNotExists(String bucketName) {
		if (bucketNotExists(bucketName)) {
			makeBucket(bucketName);
		}
	}

	private void throwIfBucketNotExists(String bucketName) {
		if (bucketNotExists(bucketName)) {
			throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, CommonExceptionMessage.INTERNAL_SERVER_ERROR);
		}
	}

	public String uploadFileToClass(
			Long classId,
			Directory directory,
			Document document,
			InputStream inputStream,
			Metadata metadata
	) throws Exception {
		return uploadFileToClass(classId, directory.getSlug(), document, inputStream, metadata);
	}

	public String uploadFileToClass(
			Long classId,
			DirectorySlugProjection directorySlugProjection,
			Document document,
			InputStream inputStream,
			Metadata metadata
	) throws Exception {
		return uploadFileToClass(classId, directorySlugProjection.getSlug(), document, inputStream, metadata);
	}

	public String uploadFileToClass(
			Long classId,
			String directorySlug,
			Document document,
			InputStream inputStream,
			Metadata metadata
	) throws Exception {
		return uploadFileToPath(
				inputStream,
				metadata,
				S3Config.Bucket.ROOT,
				FileUtils.buildPath(
						S3Config.Directory.UPLOAD_CLASS,
						String.valueOf(classId),
						directorySlug
				),
				document.getKey() + "." + metadata.getString(DocumentMetadataKey.FILE_EXTENSION)
		);
	}

	public String uploadFileToPath(
			InputStream inputStream,
			Metadata metadata,
			String bucketName,
			String targetPath,
			String storageFileName
	) throws Exception {
		throwIfBucketNotExists(bucketName);

		if (StringUtils.hasText(targetPath)) {
			targetPath = ensureForwardSlash(targetPath);
		} else {
			targetPath = "";
		}

		String objectName = targetPath + storageFileName;

		createFile(bucketName, objectName, inputStream, metadata);

		return objectName;
	}

	public boolean exists() {
		return false;
	}

	public InputStream getTempFile(String fileName) {
		return s3Client.getObject(
				GetObjectRequest.builder()
						.bucket(S3Config.Bucket.ROOT)
						.key(
								FileUtils
										.buildPath(
												S3Config.Directory.UPLOAD_TEMP,
												fileName
										)
						)
						.build()
		);
	}

	public boolean documentExists(String filePath) {
		try {
			s3Client.headObject(request -> request.bucket(S3Config.Bucket.ROOT).key(filePath));
			return true;
		} catch (S3Exception exception) {
			if (exception.statusCode() == 404) return false;
			throw exception;
		}
	}

	public InputStream getFile(String filePath) {
		return s3Client.getObject(
				GetObjectRequest.builder()
						.bucket(S3Config.Bucket.ROOT)
						.key(filePath)
						.build()
		);
	}

	public String generatePresignedGetUrl(String filePath, Duration duration, String verifiedMime) {
		boolean inline = Set.of("application/pdf", "text/plain", "image/png", "image/jpeg", "image/webp").contains(verifiedMime);
		GetObjectRequest getObjectRequest = GetObjectRequest.builder()
				.bucket(S3Config.Bucket.ROOT)
				.key(filePath)
				.responseContentType(verifiedMime)
				.responseContentDisposition(inline ? "inline" : "attachment")
				.responseCacheControl("private, no-store")
				.build();

		GetObjectPresignRequest getObjectPresignRequest = GetObjectPresignRequest.builder()
				.signatureDuration(duration)
				.getObjectRequest(getObjectRequest)
				.build();

		return s3Presigner.presignGetObject(getObjectPresignRequest).url().toString();
	}

	public void deleteTempFile(String fileName) {
		deleteFile(S3Config.Bucket.ROOT, S3Config.Directory.UPLOAD_TEMP, fileName);
	}

	public void deleteDocumentObject(String storagePath) {
		s3Client.deleteObject(DeleteObjectRequest.builder()
				.bucket(S3Config.Bucket.ROOT).key(storagePath).build());
	}

	public void deleteClassFile(Long classId, String directorySlug, String fileName) {
		deleteFile(
				S3Config.Bucket.ROOT,
				FileUtils.buildPath(
						S3Config.Directory.UPLOAD_CLASS,
						String.valueOf(classId),
						directorySlug
				),
				fileName
		);
	}

	public void deleteFile(
			String bucketName,
			String directoryName,
			String fileName
	) {
		s3Client.deleteObject(
				DeleteObjectRequest.builder()
						.bucket(bucketName)
						.key(
								FileUtils.buildPath(
										directoryName,
										fileName
								)
						)
						.build()
		);
	}

	public void createUserDirectory(
			Long userId,
			String directoryName
	) throws Exception {
		createDirectory(
				S3Config.Bucket.ROOT,
				FileUtils.buildPath(
						S3Config.Directory.UPLOAD_USER,
						userId.toString(),
						directoryName
				)
		);
	}

	private String ensureForwardSlash(String directoryName) {
		return directoryName.endsWith("/") ? directoryName : directoryName + "/";
	}

	public void createDirectory(
			String bucketName,
			String directoryName
	) {
		directoryName = ensureForwardSlash(directoryName);
		try {
			createEmptyFile(bucketName, directoryName);
		} catch (Exception exception) {
			throw new GlobalException(
					GlobalException.Type.INTERNAL_SERVER_ERROR,
					DirectoryExceptionMessage.CREATE_FAILED
			);
		}
	}

	private ListObjectsV2Request listDirectoryRequest(String bucketName, String prefix) {
		return ListObjectsV2Request.builder()
				.bucket(bucketName)
				.prefix(prefix)
				.build();
	}

	private void deleteObject(String bucketName, String key) {
		s3Client.deleteObject(DeleteObjectRequest.builder()
				.bucket(bucketName)
				.key(key)
				.build());
	}

	public void renameDirectory(
			String bucketName,
			String oldDirectoryName,
			String newDirectoryName
	) {
		String oldPrefix = ensureForwardSlash(oldDirectoryName);
		String newPrefix = ensureForwardSlash(newDirectoryName);
		if (oldPrefix.equals(newPrefix)) {
			return;
		}

		try {
			createDirectory(bucketName, newPrefix);

			ListObjectsV2Request listObjectsV2Request = listDirectoryRequest(bucketName, oldPrefix);

			for (var page : s3Client.listObjectsV2Paginator(listObjectsV2Request)) {
				for (S3Object s3Object : page.contents()) {
					String oldKey = s3Object.key();
					if (!oldKey.equals(oldPrefix)) {
						String newKey = newPrefix + oldKey.substring(oldPrefix.length());
						s3Client.copyObject(
								CopyObjectRequest.builder()
										.sourceBucket(bucketName)
										.sourceKey(oldKey)
										.destinationBucket(bucketName)
										.destinationKey(newKey)
										.build()
						);
					}
					deleteObject(bucketName, oldKey);
				}
			}
		} catch (Exception exception) {
			throw new GlobalException(
					GlobalException.Type.INTERNAL_SERVER_ERROR,
					DirectoryExceptionMessage.RENAME_FAILED,
					exception
			);
		}
	}

	public void deleteDirectory(
			String bucketName,
			String directoryName
	) {
		String prefix = ensureForwardSlash(directoryName);
		try {
			ListObjectsV2Request listObjectsV2Request = listDirectoryRequest(bucketName, prefix);

			for (var page : s3Client.listObjectsV2Paginator(listObjectsV2Request)) {
				for (S3Object s3Object : page.contents()) {
					deleteObject(bucketName, s3Object.key());
				}
			}
		} catch (Exception exception) {
			throw new GlobalException(
					GlobalException.Type.INTERNAL_SERVER_ERROR,
					DirectoryExceptionMessage.DELETE_FAILED,
					exception
			);
		}
	}

	public void createFile(
			String bucketName,
			String directoryName,
			InputStream inputStream,
			Metadata metadata
	) throws Exception {
		try (inputStream) {
			s3Client.putObject(
					PutObjectRequest.builder()
							.bucket(bucketName)
							.key(directoryName)
							.contentType(metadata.getString(DocumentMetadataKey.FILE_MIME_TYPE))
							.build(),
					RequestBody.fromInputStream(
							inputStream,
							metadata.getLong(DocumentMetadataKey.FILE_SIZE)
					)
			);
		}
	}

	private void createEmptyFile(
			String bucketName,
			String directoryName
	) throws Exception {
		try (InputStream inputStream = new ByteArrayInputStream(new byte[0])) {
			s3Client.putObject(
					PutObjectRequest.builder()
							.bucket(bucketName)
							.key(directoryName)
							.build(),
					RequestBody.fromInputStream(
							inputStream,
							0L
					)
			);
		}
	}

}
