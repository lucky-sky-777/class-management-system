package com.mezon.classmanagement.backend.domain.document.service;

import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.config.s3.S3Config;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentStorageProjection;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;

import java.util.List;

/**
 * Stateless helper for constructing document S3 paths and cleaning up stored objects.
 */
final class DocumentStorageHelper {

	private DocumentStorageHelper() {
	}

	static String buildClassDocumentPath(
			Long classId,
			String directorySlug,
			String key,
			String fileExtension
	) {
		return FileUtils.buildPath(
				S3Config.Directory.UPLOAD_CLASS,
				String.valueOf(classId),
				directorySlug,
				key + "." + fileExtension
		);
	}

	static void deleteClassFiles(
			S3Service s3Service,
			Long classId,
			String directorySlug,
			List<DocumentStorageProjection> documents
	) {
		for (DocumentStorageProjection document : documents) {
			if (document.getKey() != null) {
				s3Service.deleteClassFile(
						classId,
						directorySlug,
						document.getKey() + "." + document.getFileExtension()
				);
			}
		}
	}

}
