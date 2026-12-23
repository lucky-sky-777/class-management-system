package com.mezon.classmanagement.backend.domain.document.service;

import com.mezon.classmanagement.backend.domain.directory.document.service.DirectoryDocumentService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Listens for document lifecycle events and synchronizes directory-document associations.
 */
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class DocumentEventListener {

	DirectoryDocumentService directoryDocumentService;

	@TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
	public void handleDirectoryCreated(DocumentService.DocumentCreatedEvent documentCreatedEvent) {
		directoryDocumentService.create(documentCreatedEvent.directoryId(), documentCreatedEvent.documentId());
	}

}
