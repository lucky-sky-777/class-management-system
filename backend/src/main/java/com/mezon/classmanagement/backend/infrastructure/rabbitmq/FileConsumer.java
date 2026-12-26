package com.mezon.classmanagement.backend.infrastructure.rabbitmq;

import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import com.mezon.classmanagement.backend.config.RabbitConfig;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.IngestService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
@ConditionalOnProperty(name = "app.workers.enabled", matchIfMissing = true)
public class FileConsumer {

	IngestService ingestService;

	@RabbitListener(queues = RabbitConfig.FILE_QUEUE)
	public void receive(RabbitIngestRequest rabbitIngestRequest) {

		if (rabbitIngestRequest == null || rabbitIngestRequest.generation() == null
				|| rabbitIngestRequest.classId() == null || rabbitIngestRequest.classId() <= 0
				|| rabbitIngestRequest.documentId() == null || rabbitIngestRequest.documentId() <= 0
				|| rabbitIngestRequest.originalFileName() == null || rabbitIngestRequest.originalFileName().isBlank()
				|| rabbitIngestRequest.originalFileName().length() > 200 || rabbitIngestRequest.filePathInS3() == null
				|| rabbitIngestRequest.filePathInS3().length() > 1024 || rabbitIngestRequest.filePathInS3().isBlank()) {
			throw new AmqpRejectAndDontRequeueException("Invalid ingest message");
		}
		ingestService.ingestFromRabbit(rabbitIngestRequest);

	}

}
