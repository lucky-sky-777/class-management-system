package com.mezon.classmanagement.backend.common.security;

import lombok.extern.slf4j.Slf4j;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Slf4j
public final class AdministrationAudit {
	private AdministrationAudit() {}

	public static void record(String operation, Long classId, Long targetId) {
		record(operation, classId, targetId, null);
	}

	public static void record(String operation, Long classId, Long targetId, String authority) {
		Long actorId = TokenSecurity.currentActor();
		Runnable write = () -> log.info("operation={} actorId={} classId={} targetId={} authority={}",
				operation, actorId, classId, targetId, authority);
		if (!TransactionSynchronizationManager.isSynchronizationActive()) {
			write.run();
			return;
		}
		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
			@Override
			public void afterCommit() {
				write.run();
			}
		});
	}
}
