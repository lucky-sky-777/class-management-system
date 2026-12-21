package com.mezon.classmanagement.backend.domain.directory.service;

import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.config.s3.S3Config;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Listens for directory lifecycle events and mirrors create/rename/delete operations to S3.
 */
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class DirectoryEventListener {

	S3Service s3Service;

	@TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
	public void handleDirectoryCreated(DirectoryService.DirectoryCreatedEvent event) {
		s3Service.createDirectory(
				S3Config.Bucket.ROOT,
				FileUtils.buildPath(
						S3Config.Directory.UPLOAD_CLASS,
						Long.toString(event.classId()),
						event.directorySlug()
				)
		);
	}

	@TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
	public void handleDirectoryRenamed(DirectoryService.DirectoryRenamedEvent event) {
		s3Service.renameDirectory(
				S3Config.Bucket.ROOT,
				FileUtils.buildPath(
						S3Config.Directory.UPLOAD_CLASS,
						Long.toString(event.classId()),
						event.oldDirectorySlug()
				),
				FileUtils.buildPath(
						S3Config.Directory.UPLOAD_CLASS,
						Long.toString(event.classId()),
						event.newDirectorySlug()
				)
		);
	}

	@TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
	public void handleDirectoryDeleted(DirectoryService.DirectoryDeletedEvent event) {
		s3Service.deleteDirectory(
				S3Config.Bucket.ROOT,
				FileUtils.buildPath(
						S3Config.Directory.UPLOAD_CLASS,
						Long.toString(event.classId()),
						event.directorySlug()
				)
		);
	}

}
