package com.mezon.classmanagement.backend.infrastructure.embedding.service;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.EmbeddingExceptionMessage;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.common.util.GeminiPromptBuilder;
import com.mezon.classmanagement.backend.domain.aimodel.gemini.config.GeminiConfig;
import com.mezon.classmanagement.backend.infrastructure.api.key.service.GeminiApiKeyService;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.message.ImageContent;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.exception.HttpException;
import dev.langchain4j.exception.LangChain4jException;
import dev.langchain4j.exception.RateLimitException;
import dev.langchain4j.exception.RetriableException;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.embedding.request.EmbeddingInput;
import dev.langchain4j.model.embedding.request.EmbeddingRequest;
import dev.langchain4j.model.embedding.response.EmbeddingResponse;
import dev.langchain4j.model.googleai.GoogleAiEmbeddingModel;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class EmbeddingService {

//	ObjectMapper objectMapper;
//	GeminiEmbeddingHttpClient embeddingHttpClient;
//
//	/**
//	 * Tạo vector từ một Media (hình ảnh, âm thanh,...).
//	 */
//	public BaseVector embedSingleMedia(
//			byte[] mediaBytes,
//			String mimeType
//	) throws Exception {
//		String base64Data = Base64.getEncoder().encodeToString(mediaBytes);
//
//		GeminiMediaEmbeddingRequest request = new GeminiMediaEmbeddingRequest(
//				new GeminiMediaEmbeddingRequest.Content(
//						List.of(
//								new GeminiMediaEmbeddingRequest.Part(
//										new GeminiMediaEmbeddingRequest.InlineData(
//												mimeType,
//												base64Data
//										)
//								)
//						)
//				),
//				1536
//		);
//
//		String jsonBody = objectMapper.writeValueAsString(request);
//
//		return embeddingHttpClient.send(jsonBody);
//	}
//
//	// Tạo vector từ một Media (hình ảnh, âm thanh,...).
//	public BaseVector embedSingleMedia(MultipartFile file) throws Exception {
//		byte[] fileBytes = file.getBytes();
//
//		return embedSingleMedia(
//				fileBytes,
//				FileUtils.detectMimeTypeFromMultipartFile(file)
//		);
//	}
//
//	// Tạo danh sách vector từ nhiều Media (hình ảnh, âm thanh,...).
//	public List<BaseVector> embedMultipleMedia(List<MultipartFile> multipartFileList) throws Exception {
//		List<GeminiBatchMediaEmbeddingRequest.Item> itemList = new ArrayList<>();
//
//		for (MultipartFile multipartFile : multipartFileList) {
//			itemList.add(
//					new GeminiBatchMediaEmbeddingRequest.Item(
//							"models/gemini-embedding-2",
//							new GeminiMediaEmbeddingRequest.Content(
//									List.of(
//											new GeminiMediaEmbeddingRequest.Part(
//													new GeminiMediaEmbeddingRequest.InlineData(
//															FileUtils.detectMimeTypeFromMultipartFile(multipartFile),
//															"base64"
//													)
//											)
//									)
//							)
//					)
//			);
//		}
//
//		GeminiBatchMediaEmbeddingRequest request = new GeminiBatchMediaEmbeddingRequest(
//				itemList
//		);
//
//		String json = objectMapper.writeValueAsString(request);
//
//		return embeddingHttpClient.sendBatch(json);
//	}
//
//	/**
//	 * Text
//	 */
//
//	// Tạo vector từ một đoạn văn bản.
//	// Dùng khi văn bản là một truy vấn (nội dung tìm kiếm, đặt câu hỏi,...).
//	public BaseVector embedSingleQueryText(String content) {
//		String prompt = GeminiPromptBuilder.buildQueryPrompt(content);
//
//		try {
//			return embedSingleText(prompt);
//		} catch (GlobalException e) {
//			throw e;
//		} catch (Exception e) {
//			throw new GlobalException(
//					GlobalException.Type.INTERNAL_SERVER_ERROR,
//					e.getMessage()
//			);
//		}
//	}
//
//	// Tạo vector từ một đoạn văn bản.
//	// Dùng khi văn bản là một thông tin (nội dung trong tài liệu, câu trả lời,...).
//	public BaseVector embedSingleDocumentText(
//			String title,
//			String content
//	) {
//		String prompt = GeminiPromptBuilder.buildDocumentPrompt(title, content);
//
//		try {
//			return embedSingleText(prompt);
//		} catch (GlobalException e) {
//			throw e;
//		} catch (Exception e) {
//			throw new GlobalException(
//					GlobalException.Type.INTERNAL_SERVER_ERROR,
//					e.getMessage()
//			);
//		}
//	}
//
//	private BaseVector embedSingleText(String prompt) throws Exception {
//		GeminiTextEmbeddingRequest request = new GeminiTextEmbeddingRequest(
//				GeminiConstant.Model.GEMINI_EMBEDDING_2.getName(),
//				new GeminiTextEmbeddingRequest.Content(
//						List.of(
//								new GeminiTextEmbeddingRequest.Part(
//										prompt
//								)
//						)
//				),
//				1536
//		);
//
//		String jsonBody = objectMapper.writeValueAsString(request);
//
//		return embeddingHttpClient.send(jsonBody);
//	}
//
//	public List<BaseVector> embedMultipleQueryText(List<String> contentList) throws Exception {
//		List<String> promptList = new ArrayList<>();
//
//		for (String content : contentList) {
//			promptList.add(
//					GeminiPromptBuilder.buildQueryPrompt(content)
//			);
//		}
//
//		return embedMultipleText(promptList);
//	}
//
//	public List<BaseVector> embedMultipleDocumentText(
//			String title,
//			List<String> chunkList
//	) {
//		List<String> promptList = new ArrayList<>();
//
//		for (String chunk : chunkList) {
//			promptList.add(
//					GeminiPromptBuilder.buildDocumentPrompt(
//							title,
//							chunk
//					)
//			);
//		}
//
//		try {
//			return embedMultipleText(promptList);
//		} catch (GlobalException e) {
//			throw e;
//		} catch (Exception e) {
//			throw new GlobalException(
//					GlobalException.Type.INTERNAL_SERVER_ERROR,
//					e.getMessage()
//			);
//		}
//	}
//
//	private List<BaseVector> embedMultipleText(List<String> promptList) throws Exception {
//
//		List<BaseVector> allVectors = new ArrayList<>();
//
//		int totalChunks = promptList.size();
//
//		for (int i = 0; i < totalChunks; i += MAX_BATCH_SIZE) {
//			int endIndex = Math.min(i + MAX_BATCH_SIZE, totalChunks);
//			List<String> subList = promptList.subList(i, endIndex);
//
//			List<GeminiBatchTextEmbeddingRequest.Item> itemList = it(subList);
//
//			GeminiBatchTextEmbeddingRequest batchRequestBody = new GeminiBatchTextEmbeddingRequest(itemList);
//			String jsonBody = objectMapper.writeValueAsString(batchRequestBody);
//
//			List<BaseVector> batchResult = embeddingHttpClient.sendBatch(jsonBody);
//
//			allVectors.addAll(batchResult);
//
//			if (endIndex < totalChunks) {
//				Thread.sleep(5000);
//			}
//		}
//
//		return allVectors;
//	}
//
//	private List<GeminiBatchTextEmbeddingRequest.Item> it(List<String> subList) {
//		List<GeminiBatchTextEmbeddingRequest.Item> individualRequests = new ArrayList<>();
//
//		for (String chunkText : subList) {
//			individualRequests.add(
//					new GeminiBatchTextEmbeddingRequest.Item(
//							GeminiConstant.Model.GEMINI_EMBEDDING_2.getName(),
//							new GeminiTextEmbeddingRequest.Content(
//									List.of(
//											new GeminiTextEmbeddingRequest.Part(
//													chunkText
//											)
//									)
//							),
//							1536
//					)
//			);
//		}
//
//		return individualRequests;
//	}
//
//	public void ping() {
//		embeddingHttpClient.ping();
//	}

	private static final int MAX_BATCH_SIZE = 10;
	private static final int MAX_ATTEMPTS = 3;
	private static final long BATCH_DELAY_MS = 5000L;
	private static final long RETRY_BASE_DELAY_MS = 250L;
	private static final long RATE_LIMIT_COOLDOWN_MS = 1000L;
	private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(30);

	GeminiApiKeyService geminiApiKeyService;
	Map<String, EmbeddingModel> modelByApiKey = new ConcurrentHashMap<>();

	/**
	 * Single Media
	 */

	// Tạo vector từ một Media (hình ảnh) bằng LangChain4j.
	public BaseVector embedSingleMedia(
			byte[] mediaBytes,
			String mimeType
	) throws Exception {
		ImageContent imageContent = toImageContent(mediaBytes, mimeType);
		EmbeddingRequest embeddingRequest = EmbeddingRequest.builder()
				.input(imageContent)
				.build();

		EmbeddingResponse embeddingResponse = executeWithRetry(model -> model.embed(embeddingRequest));
		return new BaseVector(embeddingResponse.embeddings().getFirst().vector());
	}

	// Tạo vector từ một Media (hình ảnh) bằng LangChain4j.
	public BaseVector embedSingleMedia(MultipartFile multipartFile) throws Exception {
		return embedSingleMedia(
				multipartFile.getBytes(),
				FileUtils.detectMimeTypeFromMultipartFile(multipartFile)
		);
	}

	/**
	 * Multiple Media
	 */

	// Tạo danh sách vector từ nhiều Media (hình ảnh) bằng LangChain4j.
	public List<BaseVector> embedMultipleMedia(List<MultipartFile> multipartFileList) throws Exception {
		if (multipartFileList == null || multipartFileList.isEmpty()) {
			return List.of();
		}

		List<EmbeddingInput> inputs = new ArrayList<>(multipartFileList.size());
		for (MultipartFile multipartFile : multipartFileList) {
			String mimeType = FileUtils.detectMimeTypeFromMultipartFile(multipartFile);
			inputs.add(EmbeddingInput.from(toImageContent(multipartFile.getBytes(), mimeType)));
		}

		List<BaseVector> allVectors = new ArrayList<>(inputs.size());
		int total = inputs.size();

		for (int index = 0; index < total; index += MAX_BATCH_SIZE) {
			int endIndex = Math.min(index + MAX_BATCH_SIZE, total);
			EmbeddingRequest embeddingRequest = EmbeddingRequest.builder()
					.inputs(inputs.subList(index, endIndex))
					.build();

			EmbeddingResponse embeddingResponse = executeWithRetry(model -> model.embed(embeddingRequest));
			for (Embedding embedding : embeddingResponse.embeddings()) {
				allVectors.add(new BaseVector(embedding.vector()));
			}

			if (endIndex < total) {
				Thread.sleep(BATCH_DELAY_MS);
			}
		}

		return allVectors;
	}

	/**
	 * Single Text
	 */

	// Tạo vector từ một đoạn văn bản truy vấn bằng LangChain4j.
	public BaseVector embedSingleQueryText(String content) {
		String prompt = GeminiPromptBuilder.buildQueryPrompt(content);

		return executeEmbedding(() -> embedSingleText(prompt));
	}

	// Tạo vector từ một đoạn văn bản tài liệu bằng LangChain4j.
	public BaseVector embedSingleDocumentText(
			String title,
			String content
	) {
		String prompt = GeminiPromptBuilder.buildDocumentPrompt(title, content);

		return executeEmbedding(() -> embedSingleText(prompt));
	}

	@FunctionalInterface
	private interface EmbeddingOperation<T> {
		T execute() throws InterruptedException;
	}

	private <T> T executeEmbedding(EmbeddingOperation<T> embeddingOperation) {
		try {
			return embeddingOperation.execute();
		} catch (GlobalException globalException) {
			throw globalException;
		} catch (InterruptedException interruptedException) {
			Thread.currentThread().interrupt();
			throw new GlobalException(
					GlobalException.Type.INTERNAL_SERVER_ERROR,
					interruptedException.getMessage(),
					interruptedException
			);
		} catch (Exception exception) {
			throw new GlobalException(
					GlobalException.Type.INTERNAL_SERVER_ERROR,
					exception.getMessage(),
					exception
			);
		}
	}

	private BaseVector embedSingleText(String prompt) throws InterruptedException {
		Embedding embedding = executeWithRetry(model -> model.embed(prompt).content());
		return new BaseVector(embedding.vector());
	}

	/**
	 * Multiple Text
	 */

	public List<BaseVector> embedMultipleQueryText(List<String> contentList) throws Exception {
		List<String> promptList = new ArrayList<>();

		for (String content : contentList) {
			promptList.add(GeminiPromptBuilder.buildQueryPrompt(content));
		}

		return embedMultipleText(promptList);
	}

	public List<BaseVector> embedMultipleDocumentText(
			String title,
			List<String> chunkList
	) {
		return embedChecked(title, chunkList, () -> {});
	}

	public List<BaseVector> embedChecked(String title, List<String> chunkList, Runnable check) {
		List<String> promptList = new ArrayList<>();

		for (String chunk : chunkList) {
			promptList.add(GeminiPromptBuilder.buildDocumentPrompt(title, chunk));
		}

		return executeEmbedding(() -> embedMultipleText(promptList, check));
	}

	private List<BaseVector> embedMultipleText(List<String> prompts) throws InterruptedException {
		return embedMultipleText(prompts, () -> {});
	}

	private List<BaseVector> embedMultipleText(List<String> promptList, Runnable check) throws InterruptedException {
		if (promptList == null || promptList.isEmpty()) {
			return List.of();
		}

		List<BaseVector> allVectors = new ArrayList<>(promptList.size());
		int totalChunks = promptList.size();

		for (int index = 0; index < totalChunks; index += MAX_BATCH_SIZE) {
			int endIndex = Math.min(index + MAX_BATCH_SIZE, totalChunks);
			List<TextSegment> segments = promptList.subList(index, endIndex).stream()
					.map(TextSegment::from)
					.toList();

			List<Embedding> batchResult = executeWithRetry(model -> {
				check.run();
				return model.embedAll(segments).content();
			});
			for (Embedding embedding : batchResult) {
				allVectors.add(new BaseVector(embedding.vector()));
			}

			if (endIndex < totalChunks) {
				Thread.sleep(BATCH_DELAY_MS);
			}
		}

		return allVectors;
	}

	public void ping() {
		List<String> keys = geminiApiKeyService.getKeyList();
		if (keys == null) {
			return;
		}

		for (String key : keys) {
			try {
				getOrCreateModel(key).embed("test");

			} catch (LangChain4jException langChain4jException) {
				if (langChain4jException.getCause() instanceof HttpException httpException) {

				}
			} catch (Exception exception) {
				// intentionally ignored, matching prior behavior
			}
		}
	}

	private ImageContent toImageContent(byte[] mediaBytes, String mimeType) {
		if (mimeType == null || !mimeType.startsWith("image/")) {
			throw new UnsupportedOperationException(
					EmbeddingExceptionMessage.UNSUPPORTED_MEDIA.formatted(mimeType)
			);
		}
		String base64Data = Base64.getEncoder().encodeToString(mediaBytes);
		return ImageContent.from(base64Data, mimeType);
	}

	private EmbeddingModel getOrCreateModel(String apiKey) {
		return modelByApiKey.computeIfAbsent(apiKey, key -> GoogleAiEmbeddingModel.builder()
				.apiKey(key)
				.modelName(GeminiConfig.Embedding.MODEL)
				.outputDimensionality(GeminiConfig.Embedding.DIMENSION)
				.timeout(REQUEST_TIMEOUT)
				.maxRetries(0)
				.build());
	}

	private <T> T executeWithRetry(Function<EmbeddingModel, T> operation) throws InterruptedException {
		for (int attempt = 1; ; attempt++) {
			String apiKey = geminiApiKeyService.nextApiKey();
			EmbeddingModel embeddingModel = getOrCreateModel(apiKey);
			long waitMs = RETRY_BASE_DELAY_MS * attempt;
			try {
				return operation.apply(embeddingModel);
			} catch (RateLimitException rateLimitException) {
				geminiApiKeyService.rateLimit(
						apiKey,
						Instant.now().plusMillis(Math.max(waitMs, RATE_LIMIT_COOLDOWN_MS))
				);
				if (attempt == MAX_ATTEMPTS) {
					throw new GlobalException(GlobalException.Type.TOO_MANY_REQUEST, EmbeddingExceptionMessage.GEMINI_RATE_LIMIT, rateLimitException);
				}
			} catch (RetriableException retriableException) {
				if (attempt == MAX_ATTEMPTS) {
					throw retriableException;
				}
			} catch (LangChain4jException langChain4jException) {
				if (!(langChain4jException.getCause() instanceof IOException) || attempt == MAX_ATTEMPTS) {
					throw langChain4jException;
				}
			}
			Thread.sleep(waitMs);
		}
	}

}
