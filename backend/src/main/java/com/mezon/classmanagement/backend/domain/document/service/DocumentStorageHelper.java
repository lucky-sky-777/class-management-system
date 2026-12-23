package com.mezon.classmanagement.backend.domain.document.service;

import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.config.s3.S3Config;


/**
 * Stateless helper for constructing document S3 paths.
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
}
