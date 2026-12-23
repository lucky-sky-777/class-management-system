package com.mezon.classmanagement.backend.infrastructure.rabbitmq;

import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.config.RabbitConfig;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.amqp.rabbit.connection.CorrelationData;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class FileProducer {

	RabbitTemplate rabbitTemplate;

	public void send(RabbitIngestRequest rabbitIngestRequest) throws Exception {
		CorrelationData correlationData = new CorrelationData();
		rabbitTemplate.convertAndSend(RabbitConfig.FILE_QUEUE, rabbitIngestRequest, correlationData);
		var result = correlationData.getFuture().get(10, TimeUnit.SECONDS);
		if (!result.ack() || correlationData.getReturned() != null) {
			throw new IllegalStateException(DocumentExceptionMessage.INGEST_REJECTED);
		}
	}
}
