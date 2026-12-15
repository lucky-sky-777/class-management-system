package com.mezon.classmanagement.backend.domain_document.main.rag.assistant;

import com.mezon.classmanagement.backend.domain_document.main.rag.constant.RagConstant;
import dev.langchain4j.service.Result;
import dev.langchain4j.service.SystemMessage;
import dev.langchain4j.service.UserMessage;
import dev.langchain4j.service.V;

public interface RagAssistant {

	@SystemMessage(RagConstant.SYSTEM_INSTRUCTION)
	@UserMessage("{{prompt}}")
	Result<String> chat(@V("prompt") String prompt);

}