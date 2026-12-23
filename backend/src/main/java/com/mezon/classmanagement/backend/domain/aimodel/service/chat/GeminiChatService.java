package com.mezon.classmanagement.backend.domain.aimodel.service.chat;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.message.EmbeddingExceptionMessage;
import com.mezon.classmanagement.backend.domain.rag.assistant.RagAssistant;
import com.mezon.classmanagement.backend.domain.rag.constant.RagConstant;
import dev.langchain4j.exception.HttpException;
import dev.langchain4j.exception.LangChain4jException;
import dev.langchain4j.model.output.FinishReason;
import dev.langchain4j.service.Result;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

@SuppressWarnings(value = {WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class GeminiChatService {

	RagAssistant ragAssistant;

	public void chat(String message) {
		Result<String> result = ragAssistant.chat(message);
	}

	public String chatRag(String message) {
		try {
			Result<String> result = ragAssistant.chat(message);

			if (result.finishReason() == FinishReason.CONTENT_FILTER) {
				System.out.println("[CONTENT_FILTER]");
				return RagConstant.DOCUMENT_NOT_MENTION;
			}

			String answer = result.content();
			if (answer != null && !answer.isBlank()) {
				return answer.trim();
			}

			System.out.println("[NO_RESPONSE]");
			return RagConstant.DOCUMENT_NOT_MENTION;
		} catch (LangChain4jException langChain4jException) {
			if (langChain4jException.getCause() instanceof HttpException httpException) {
				throw new RuntimeException(
						EmbeddingExceptionMessage.GEMINI_STATUS_ERROR.formatted(httpException.statusCode(), httpException.getMessage()), langChain4jException);
			}
			throw new RuntimeException(EmbeddingExceptionMessage.GEMINI_REQUEST_FAILED.formatted(langChain4jException.getMessage()), langChain4jException);
		}
	}

}