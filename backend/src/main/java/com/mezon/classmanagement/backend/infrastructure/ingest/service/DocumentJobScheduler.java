package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.concurrent.Executor;
import java.util.concurrent.Semaphore;

@Component
public class DocumentJobScheduler {
	private final DocumentOutbox outbox;
	private final JdbcTemplate jdbc;
	private final Executor executor;
	private final Semaphore slots = new Semaphore(2);

	public DocumentJobScheduler(DocumentOutbox outbox, JdbcTemplate jdbc, @Qualifier("documentExecutor") Executor executor) {
		this.outbox = outbox;
		this.jdbc = jdbc;
		this.executor = executor;
	}

	@Scheduled(fixedDelay = 1000)
	public void dispatch() {
		int available = slots.availablePermits();
		for (int i = 0; i < available && slots.tryAcquire(); i++) {
			try {
				executor.execute(() -> {
					try {
						while (outbox.processNext()) {
							// Each iteration commits exactly one job step.
						}
					} finally {
						slots.release();
					}
				});
			} catch (RuntimeException e) {
				slots.release();
				throw e;
			}
		}
	}

	@Scheduled(fixedDelay = 60000)
	public void expireAbandonedUploads() {
		jdbc.update("""
				UPDATE documents SET status = 'ERROR'
				WHERE status = 'UPLOADING'
					AND coalesce(ingest_started_at, created_at) < now() - interval '2 hours'
				""");
	}
}
