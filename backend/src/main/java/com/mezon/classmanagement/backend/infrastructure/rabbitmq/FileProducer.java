package com.mezon.classmanagement.backend.infrastructure.rabbitmq;

import org.springframework.amqp.rabbit.connection.CorrelationData;
import java.util.concurrent.TimeUnit;
import com.mezon.classmanagement.backend.config.RabbitConfig;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class FileProducer {

	RabbitTemplate rabbitTemplate;

	public void send(RabbitIngestRequest request) throws Exception {
		CorrelationData confirmation = new CorrelationData();
		rabbitTemplate.convertAndSend(RabbitConfig.FILE_QUEUE, request, confirmation);
		var result = confirmation.getFuture().get(10, TimeUnit.SECONDS);
		if (!result.ack() || confirmation.getReturned() != null) {
			throw new IllegalStateException("RabbitMQ did not accept the ingest job");
		}
	}
}
