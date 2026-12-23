
package com.mezon.classmanagement.backend.domain.rag.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.mezon.classmanagement.backend.common.env.GeminiEnv;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Slf4j
@Service
public class HydeService {

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(5);
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(10);

    private static final String GEMINI_HYDE_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/"
                    + "gemini-3.5-flash-lite:generateContent";

    private static final String HYDE_SYSTEM_INSTRUCTION = """
            Bạn là một chuyên gia truy xuất thông tin
            trong hệ thống RAG đa ngôn ngữ.

            Nhiệm vụ của bạn là tạo một đoạn tài liệu giả định
            có khả năng tương đồng với đoạn tài liệu nguồn
            chứa câu trả lời cho câu hỏi được cung cấp.

            Đoạn văn này được sử dụng để tạo embedding
            và tìm kiếm tài liệu, không phải để trả lời
            trực tiếp cho người dùng cuối.

            Yêu cầu:
            - Sử dụng cùng ngôn ngữ với câu hỏi.
            - Giữ nguyên tên riêng, thực thể, từ khóa
              và thuật ngữ quan trọng.
            - Tập trung vào đúng thông tin câu hỏi yêu cầu.
            - Viết ngắn gọn từ 2 đến 3 câu.
            - Sử dụng văn phong tài liệu khách quan,
              tự nhiên, giống một đoạn văn trong tài liệu nguồn.
            - Không mở rộng sang chủ đề không liên quan.
            - Không tự tạo tên riêng, số liệu hoặc mốc
              thời gian nếu không chắc chắn.
            - Không tự suy đoán thực thể chưa được xác định.
            - Không sử dụng lời chào, tiêu đề hoặc gạch đầu dòng.
            - Chỉ trả về đoạn văn giả định.
            """;

    private final HttpClient httpClient;
    private final String hydeApiKey;
    private final ObjectMapper objectMapper;

    @Autowired
    public HydeService(GeminiEnv geminiEnv) {

        this.hydeApiKey = geminiEnv.apiHydeKey;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(CONNECT_TIMEOUT)
                .build();

        this.objectMapper = new ObjectMapper();
    }

    public String generateHypotheticalDocument(String question) {

        // Kiểm tra câu hỏi rỗng
        if (question == null || question.isBlank()) {
            return "";
        }

        String originalQuestion = question.trim();

        long start = System.currentTimeMillis();

        try {

            String requestBodyJson =
                    buildHydeRequestBody(originalQuestion);

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(GEMINI_HYDE_URL))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", hydeApiKey)
                    .POST(HttpRequest.BodyPublishers
                            .ofString(requestBodyJson))
                    .timeout(REQUEST_TIMEOUT)
                    .build();

            HttpResponse<String> httpResponse =
                    httpClient.send(
                            httpRequest,
                            HttpResponse.BodyHandlers.ofString()
                    );

            if (httpResponse.statusCode() != 200) {

                log.warn(
                        "[HyDE] API error HTTP {}",
                        httpResponse.statusCode()
                );

                return originalQuestion;
            }

            JsonNode jsonNode =
                    objectMapper.readTree(httpResponse.body());

            JsonNode candidate = jsonNode
                    .path("candidates")
                    .path(0);

            JsonNode parts = candidate
                    .path("content")
                    .path("parts");

            StringBuilder stringBuilder = new StringBuilder();

            if (parts.isArray()) {

                for (JsonNode part : parts) {

                    // Không lấy nội dung reasoning/thinking
                    if (part.path("thought").asBoolean(false)) {
                        continue;
                    }

                    String text = part.path("text").asText("");

                    if (!text.isBlank()) {
                        stringBuilder.append(text).append(" ");
                    }
                }
            }

            String hypotheticalDoc =
                    stringBuilder.toString().trim();

            // Fallback nếu Gemini không trả về văn bản
            if (hypotheticalDoc.isBlank()) {

                log.warn(
                        "[HyDE] Empty response. Finish reason: {}",
                        candidate.path("finishReason").asText()
                );

                return originalQuestion;
            }

            log.info(
                    "[HyDE] Generated successfully ({}ms)",
                    System.currentTimeMillis() - start
            );

            log.info(
                    "[HyDE] Original query: {}",
                    originalQuestion
            );

            log.info(
                    "[HyDE] Generated document: {}",
                    hypotheticalDoc
            );

            return hypotheticalDoc;

        } catch (InterruptedException interruptedException) {

            Thread.currentThread().interrupt();

            log.warn("[HyDE] Request interrupted");

        } catch (Exception exception) {

            log.warn(
                    "[HyDE] Generation failed. Fallback. Reason: {}",
                    exception.getMessage()
            );
        }

        return originalQuestion;
    }

    private String buildHydeRequestBody(String question)
            throws Exception {

        ObjectNode objectNode =
                objectMapper.createObjectNode();

        // System Instruction
        ObjectNode systemInstructionNode =
                objectNode.putObject("system_instruction");

        ArrayNode arrayNode =
                systemInstructionNode.putArray("parts");

        arrayNode.addObject()
                .put("text", HYDE_SYSTEM_INSTRUCTION);

        // User Question
        ArrayNode contents =
                objectNode.putArray("contents");

        ObjectNode contentObject =
                contents.addObject();

        contentObject.put("role", "user");

        ArrayNode contentParts =
                contentObject.putArray("parts");

        contentParts.addObject()
                .put("text", question);

        // Generation Configuration
        ObjectNode generationConfig =
                objectNode.putObject("generationConfig");

        generationConfig.put("temperature", 0.1);

        generationConfig.put("maxOutputTokens", 250);

        generationConfig.put("candidateCount", 1);

        return objectMapper.writeValueAsString(objectNode);
    }
}
