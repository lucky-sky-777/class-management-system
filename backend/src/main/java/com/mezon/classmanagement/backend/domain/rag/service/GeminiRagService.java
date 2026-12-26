package com.mezon.classmanagement.backend.domain.rag.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import java.nio.charset.StandardCharsets;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.env.GeminiEnv;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.projection.DocumentChunkWithDocumentProjection;
import com.mezon.classmanagement.backend.domain.rag.constant.RagConstant;
import com.mezon.classmanagement.backend.domain.rag.projection.RagChatTurnProjection;
import com.mezon.classmanagement.backend.domain.aimodel.service.chat.GeminiChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;

@SuppressWarnings(value = {WarningConstant.SPELL_CHECKING_INSPECTION})
@Service
public class GeminiRagService {

	private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(10);

	private static final String GEMINI_API_URL =
			"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=";

	private final HttpClient httpClient;
	private final String apiKey;
	private final ObjectMapper objectMapper;
	private final GeminiChatService geminiChatService;

	@Autowired
	public GeminiRagService(GeminiEnv geminiEnv, GeminiChatService geminiChatService) {
		this(
				geminiEnv.apiKey,
				HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build(),
				geminiChatService
		);
	}

	public GeminiRagService(
			String apiKey,
			HttpClient httpClient,
			GeminiChatService geminiChatService
	) {
		this.apiKey = apiKey;
		this.httpClient = httpClient;
		this.geminiChatService = geminiChatService;
		this.objectMapper = new ObjectMapper();
	}

	/**
	 * Nhận trực tiếp List<DocumentChunk> để lấy được cả nội dung lẫn Tên tài liệu nguồn
	 */
	public String askGeminiRag(
			String question,
			List<? extends DocumentChunkWithDocumentProjection> chunks
	) throws IOException, InterruptedException {
		return askGeminiRag(question, chunks, List.of());
	}

	/**
	 * Nhận List<DocumentChunkWithDocumentProjection> kèm lịch sử trò chuyện gần đây để duy trì ngữ cảnh
	 */
	public String askGeminiRag(
			String question,
			List<? extends DocumentChunkWithDocumentProjection> chunks,
			List<? extends RagChatTurnProjection> history
	) throws IOException, InterruptedException {
		// 3. Kỹ thuật XML Tagging + Sandwich Defense
		String userPrompt = String.format(
				RagConstant.USER_PROMPT,
				formatChatHistory(history),
				getContext(chunks),
				sanitizeInput(question)
		);

		// Conservative byte budget also bounds tokenization cost for multilingual input.
		if (userPrompt.getBytes(StandardCharsets.UTF_8).length > 32768) {
			throw new GlobalException(
					GlobalException.Type.TOO_LARGE);
		}
		return geminiChatService.chatRag(userPrompt);

		// 4. Tạo JSON bằng ObjectMapper
//		String requestBodyJson = buildRequestBody(userPrompt);
//
//		HttpRequest request = HttpRequest.newBuilder()
//				.uri(URI.create(GEMINI_API_URL + this.apiKey))
//				.header("Content-Type", "application/json")
//				.POST(HttpRequest.BodyPublishers.ofString(requestBodyJson))
//				.timeout(Duration.ofSeconds(30))
//				.build();
//
//		HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
//
//		if (response.statusCode() == 200) {
//			JsonNode rootNode = objectMapper.readTree(response.body());
//			JsonNode candidates = rootNode.path("candidates");
//
//			if (candidates.isArray() && !candidates.isEmpty()) {
//				JsonNode textNode = candidates.get(0)
//						.path("content")
//						.path("parts")
//						.path(0)
//						.path("text");
//				if (!textNode.isMissingNode()) {
//					return textNode.asText().trim();
//				}
//			}
//			return "Tài liệu hiện tại không đề cập đến thông tin này.";
//		} else {
//			throw new RuntimeException("Lỗi gọi Gemini API (HTTP " + response.statusCode() + "): " + response.body());
//		}
	}

	private static String getContext(List<? extends DocumentChunkWithDocumentProjection> chunks) {
		StringBuilder stringBuilder = new StringBuilder();

		if (chunks != null && !chunks.isEmpty()) {
			for (int index = 0; index < chunks.size(); index++) {
				DocumentChunkWithDocumentProjection documentChunkWithDocumentProjection = chunks.get(index);
				String docTitle =
						documentChunkWithDocumentProjection.getDocumentTitle() != null
								? documentChunkWithDocumentProjection.getDocumentTitle()
								: "Tài liệu nội bộ";

				// Đính kèm tên tài liệu vào từng đoạn để Gemini phân biệt được nguồn khi hỏi cấp Lớp/Hệ thống
				stringBuilder.append(
						String.format(
								"[Đoạn %d | Nguồn: %s]:\n%s\n\n",
								index + 1,
								docTitle,
								documentChunkWithDocumentProjection.getContent().trim()
						)
				);
			}
		} else {
			stringBuilder.append("(Không có tài liệu / No documents)\n");
		}

		return stringBuilder.toString().trim();
	}

	private String formatChatHistory(List<? extends RagChatTurnProjection> history) {
		if (history == null || history.isEmpty()) {
			return "(Chưa có lịch sử trò chuyện)";
		}

		StringBuilder stringBuilder = new StringBuilder();
		for (int index = 0; index < history.size(); index++) {
			RagChatTurnProjection ragChatTurnProjection = history.get(index);
			String q = sanitizeInput(ragChatTurnProjection.getQuestion());
			String firstValue = sanitizeInput(ragChatTurnProjection.getAnswer());
			if (firstValue.length() > 1500) {
				firstValue = firstValue.substring(0, 1500) + "...";
			}
			stringBuilder.append(String.format("[Lượt %d]\nNgười dùng: %s\nTrợ lý AI: %s\n\n", index + 1, q, firstValue));
		}

		return stringBuilder.toString().trim();
	}

	/**
	 * Làm sạch dữ liệu đầu vào (Tránh việc người dùng tự gõ thẻ đóng XML để thoát khỏi khung)
	 *
	 * @param text Chuỗi đầu vào
	 * @return Chuỗi đã được làm sạch
	 */
	private String sanitizeInput(String text) {
		return text == null ? "" : text.trim()
				.replace("</user_query>", "")
				.replace("<user_query>", "")
				.replace("</context>", "")
				.replace("<context>", "")
				.replace("</chat_history>", "")
				.replace("<chat_history>", "");
	}

	private String buildRequestBody(String userPrompt) throws IOException {
		ObjectNode objectNode = objectMapper.createObjectNode();

		// System Instruction
		ObjectNode systemInstructionNode = objectNode.putObject("system_instruction");
		ArrayNode arrayNode = systemInstructionNode.putArray("parts");
		arrayNode.addObject().put("text", RagConstant.SYSTEM_INSTRUCTION);

		// Contents
		ArrayNode contents = objectNode.putArray("contents");
		ObjectNode contentObject = contents.addObject();
		contentObject.put("role", "user");
		ArrayNode contentParts = contentObject.putArray("parts");
		contentParts.addObject().put("text", userPrompt);

		// Generation Config
		ObjectNode generationConfig = objectNode.putObject("generationConfig");
		generationConfig.put("temperature", 0.0);
		generationConfig.put("topP", 0.8);

		return objectMapper.writeValueAsString(objectNode);
	}
}
