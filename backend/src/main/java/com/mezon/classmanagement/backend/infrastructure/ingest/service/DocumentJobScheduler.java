package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.util.concurrent.Executor;
import java.util.concurrent.Semaphore;

@Component
@ConditionalOnProperty(name = "app.workers.enabled", matchIfMissing = true)
public class DocumentJobScheduler {

	private static final int MAX_CONCURRENT_JOBS = 2;
	private static final long DISPATCH_INTERVAL_MILLIS = 1000L;
	private static final long EXPIRATION_CHECK_INTERVAL_MILLIS = 60000L;

	private final DocumentOutbox documentOutbox;
	private final JdbcTemplate jdbcTemplate;
	private final Executor executor;
	private final Semaphore slots = new Semaphore(MAX_CONCURRENT_JOBS);

	public DocumentJobScheduler(DocumentOutbox documentOutbox, JdbcTemplate jdbcTemplate, @Qualifier("documentExecutor") Executor executor) {
		this.documentOutbox = documentOutbox;
		this.jdbcTemplate = jdbcTemplate;
		this.executor = executor;
	}

	@Scheduled(fixedDelay = DISPATCH_INTERVAL_MILLIS)
	public void dispatch() {
		int available = slots.availablePermits();
		for (int index = 0; index < available && slots.tryAcquire(); index++) {
			try {
				executor.execute(() -> {
					try {
						while (documentOutbox.processNext()) {
							// Each iteration commits exactly one job step.
						}
					} finally {
						slots.release();
					}
				});
			} catch (RuntimeException runtimeException) {
				slots.release();
				throw runtimeException;
			}
		}
	}

	@Scheduled(fixedDelay = EXPIRATION_CHECK_INTERVAL_MILLIS)
	public void expireAbandonedUploads() {
		jdbcTemplate.update("""
				UPDATE documents SET status = 'ERROR'
				WHERE status = 'UPLOADING'
					AND coalesce(ingest_started_at, upload_requested_at, created_at) < now() - interval '2 hours'
				""");
		// A deferred upload must not block the DELETE job after its document is removed.
		jdbcTemplate.update("""
				DELETE FROM document_outbox j WHERE j.operation = 'UPLOAD'
					AND NOT EXISTS (SELECT FROM documents d WHERE d.id = j.document_id)
				""");
	}
}
