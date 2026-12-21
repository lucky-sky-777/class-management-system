package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.infrastructure.chunk.formatter.ChunkFormatterPipeline;
import com.mezon.classmanagement.backend.infrastructure.chunk.formatter.impl.GeminiChunkFormatter;
import com.mezon.classmanagement.backend.infrastructure.chunk.service.ChunkService;
import com.mezon.classmanagement.backend.infrastructure.chunk.strategy.impl.ChunkByParagraphWithOverlapStrategy;
import com.mezon.classmanagement.backend.infrastructure.chunk.strategy.impl.ChunkByParagraphWithoutOverlapStrategy;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.service.DocumentChunkService;
import com.mezon.classmanagement.backend.infrastructure.document_source.DocumentSource;
import com.mezon.classmanagement.backend.infrastructure.document_source.impl.InputStreamDocumentSource;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain.document.dto.request.InternalUpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.mapper.DocumentMapper;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.infrastructure.rabbitmq.FileProducer;
import dev.langchain4j.data.document.Metadata;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Queue;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class IngestService {

	EmbeddingService embeddingService;
	DirectoryService directoryService;
	DocumentService documentService;
	DocumentChunkService documentChunkService;
	DocumentMapper documentMapper;
	S3Service s3Service;
	ChunkService chunkService;
	ChunkByParagraphWithoutOverlapStrategy chunkByParagraphWithoutOverlapStrategy;
	ChunkByParagraphWithOverlapStrategy chunkByParagraphWithOverlapStrategy;
	FileProducer fileProducer;
	TagService tagService;

//	DocumentMetadataService documentMetadataService;


//	private static final Logger log = LoggerFactory.getLogger(IngestService.class);

	Queue<IngestRequest> ingestRequestQueue = new ArrayDeque<>();

	public record PreparedData(
			IngestRequest ingestRequest,
			Path tempPath,
			Metadata metadata
	) {
	}

	public void ingestMultiple(List<IngestRequest> ingestRequestList) {
		List<String> failedFileList = new ArrayList<>();
		List<PreparedData> dataList = new ArrayList<>();

		Iterator<IngestRequest> ingestRequestIterator = ingestRequestList.iterator();
		while (ingestRequestIterator.hasNext()) {
			IngestRequest request = ingestRequestIterator.next();
			MultipartFile multipartFile = request.multipartFile();

			Path tempPath;
			try {
				tempPath = Files.createTempFile("document-", ".tmp");
				multipartFile.transferTo(tempPath);

				dataList.add(
						new PreparedData(
								request,
								tempPath,
								new Metadata()
										.put("fileName", multipartFile.getOriginalFilename())
										.put("fileExtension", FileUtils.getExtension(multipartFile))
										.put("fileMimeType", FileUtils.detectMimeTypeFromMultipartFile(multipartFile))
										.put("fileSize", multipartFile.getSize())
						)
				);
			} catch (Exception e) {
				System.out.println(
						"Không thể tạo file tạm: "
								+ request.multipartFile().getOriginalFilename()
				);
				System.out.println(e.getMessage());

				failedFileList.add(request.multipartFile().getOriginalFilename());
				ingestRequestIterator.remove();
			}
		}

		ingestAsync(dataList);
	}

	@Async("documentListExecutor")
	protected void ingestAsync(List<PreparedData> preparedDataList) {
		for (PreparedData data : preparedDataList) {
			IngestRequest request = data.ingestRequest();

			ingestAsync(
					request.classId(),
					request.directoryId(),
					request.creatorUserId(),
					data.tempPath(),
					data.metadata()
			);
		}
	}

	@Deprecated(forRemoval = true)
	@Transactional
	public void ingestSingle(
			Long creatorUserId,
			Long classId,
			Long directoryId
	) {


//		try {
//			Map<String, Object> metadataMap = documentMetadataService.extract(multipartFile);
//			documentMetadataService.saveMetadata(document.getId(), metadataMap);
//		} catch (Exception e) {
//			log.warn("Extract metadata failed, documentId={}", document.getId(), e);
//		}


		// 4. Tiếp theo: xử lý bất đồng bộ
//		ingestAsync(
//				classId,
//				directory,
//				document,
//				tempFile.toString(),
//				metadata
//		);

	}

	@Async("documentExecutor")
	protected void ingestAsync(
			Long classId,
			Long directoryId,
			Long creatorUserId,
			Path tempFile,
			Metadata metadata
	) {
		// 1. Tìm thư mục
		DirectorySlugProjection directory = directoryService.findSlugByIdOrThrow(directoryId);

		// 2. Tạo document ở database
		Document document;
		try {
			document = documentService.create(
					creatorUserId, directoryId, metadata
			);
		} catch (Exception e) {
			throw new GlobalException(
					GlobalException.Type.INTERNAL_SERVER_ERROR,
					e.getMessage()
			);
		}

		// 3. Tải file lên cloud
		try (InputStream inputStream = Files.newInputStream(tempFile)) {
			String uploadedFilePath = s3Service.uploadFileToClass(
					classId,
					directory,
					document,
					inputStream,
					metadata
			);

			fileProducer.send(
					new RabbitIngestRequest(
							classId,
							document.getId(),
							uploadedFilePath,
							metadata.getString("fileName")
					)
			);
		} catch (Exception e) {
			tryDeleteDocument(document.getId());
		}
	}

	public void ingestFromRabbit(
			RabbitIngestRequest request
	) {
		System.out.println("Start ingest: " + request.originalFileName());

		try (InputStream inputStream = s3Service.getFile(request.filePathInS3())) {
			List<String> chunkList = extractChunks(inputStream, request.documentId());
			if (chunkList == null) return;

			List<BaseVector> embeddingList = embedChunks(request.originalFileName(), chunkList, request.documentId());
			if (embeddingList == null) return;

			if (!saveChunks(request.documentId(), chunkList, embeddingList)) return;

			Vector1536 headerEmbedding = embedDocumentHeader(request.originalFileName(), chunkList, request.documentId());
			if (headerEmbedding == null) return;

			tagService.autoTag(request.documentId(), chunkList);

			if (!markDocumentUploaded(request.documentId(), headerEmbedding)) return;

			System.out.println("Ingest completed: " + request.originalFileName());
		} catch (Exception e) {
			handleIngestFailure(request.documentId(), e);
		}
	}

	private List<String> extractChunks(InputStream inputStream, Long documentId) {
		try {
			DocumentSource documentSource = new InputStreamDocumentSource(inputStream);
			return chunkService.getChunkList(chunkByParagraphWithOverlapStrategy, documentSource);
		} catch (Exception e) {
			tryDeleteDocument(documentId);
			return null;
		}
	}

	private List<BaseVector> embedChunks(String originalFileName, List<String> chunkList, Long documentId) {
		try {
			List<String> formattedChunks = new ChunkFormatterPipeline(
					List.of(new GeminiChunkFormatter())
			).formatList(chunkList, new Metadata().put("fileName", originalFileName));
			return embeddingService.embedMultipleDocumentText(originalFileName, formattedChunks);
		} catch (Exception e) {
			tryDeleteDocument(documentId);
			return null;
		}
	}

	private boolean saveChunks(Long documentId, List<String> chunkList, List<BaseVector> embeddingList) {
		try {
			List<DocumentChunk> documentChunkList = new ArrayList<>();
			for (short i = 0; i < chunkList.size(); i++) {
				documentChunkList.add(
						DocumentChunk.builder()
								.document(Document.create(documentId))
								.index(i)
								.content(chunkList.get(i))
								.embedding(new Vector1536(embeddingList.get(i).getValues()))
								.build()
				);
			}
			documentChunkService.insertBatch(documentChunkList);
			return true;
		} catch (Exception out) {
			tryDeleteDocument(documentId);
			return false;
		}
	}

	private Vector1536 embedDocumentHeader(String originalFileName, List<String> chunkList, Long documentId) {
		String documentHeader;
		try {
			documentHeader = chunkList.size() >= 2
					? chunkList.get(0) + " " + chunkList.get(1)
					: chunkList.getFirst();
		} catch (Exception e) {
			tryDeleteDocument(documentId);
			return null;
		}

		try {
			return new Vector1536(
					embeddingService.embedSingleDocumentText(originalFileName, documentHeader).getValues()
			);
		} catch (Exception e) {
			tryDeleteDocument(documentId);
			return null;
		}
	}

	private boolean markDocumentUploaded(Long documentId, Vector1536 embedding) {
		try {
			documentService.updateInternal(
					documentId,
					new InternalUpdateDocumentRequestDto(Document.Status.UPLOADED, embedding)
			);
			return true;
		} catch (Exception e) {
			tryDeleteDocument(documentId);
			return false;
		}
	}

	private void handleIngestFailure(Long documentId, Exception e) {
		try {
			documentService.updateInternal(
					documentId,
					new InternalUpdateDocumentRequestDto(Document.Status.ERROR, null)
			);
		} catch (Exception e1) {
			e.addSuppressed(e1);
			return;
		}

		throw new GlobalException(
				GlobalException.Type.INTERNAL_SERVER_ERROR,
				e.getMessage() + e.getLocalizedMessage()
		);
	}

	public void tryDeleteDocument(Long documentId) {
		try {
			documentService.delete(Document.create(documentId));
		} catch (Exception out) {
			try {
				documentService.updateInternal(
						documentId,
						new InternalUpdateDocumentRequestDto(
								Document.Status.ERROR,
								null
						)
				);
			} catch (Exception e) {
				throw new GlobalException(
						GlobalException.Type.INTERNAL_SERVER_ERROR,
						e.getMessage()
				);
			}
		}
	}

}