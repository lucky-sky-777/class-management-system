package com.mezon.classmanagement.backend.infrastructure.chunk.service;

import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.infrastructure.chunk.builder.ChunkListBuilder;
import com.mezon.classmanagement.backend.infrastructure.chunk.strategy.ChunkStrategy;
import com.mezon.classmanagement.backend.infrastructure.document_source.DocumentSource;
import com.mezon.classmanagement.backend.infrastructure.document_source.impl.FileDocumentSource;
import com.mezon.classmanagement.backend.infrastructure.split.service.SplitService;
import com.mezon.classmanagement.backend.infrastructure.split.strategy.SplitStrategy;
import com.mezon.classmanagement.backend.infrastructure.split.strategy.document_splitter.impl.DocumentSplitterByParagraphWithOverlapStrategy;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.DocumentSplitter;
import dev.langchain4j.data.segment.TextSegment;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
//import org.apache.poi.hwpf.HWPFDocument;
//import org.apache.poi.hwpf.extractor.WordExtractor;
//import org.apache.poi.ooxml.POIXMLProperties;
//import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
//import org.apache.poi.xwpf.usermodel.XWPFDocument;
//import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileInputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@SuppressWarnings(value = {WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class ChunkService {

	Map<String, ChunkStrategy> chunkStrategyMap;

	public List<String> getChunkList(
			ChunkStrategy chunkStrategy,
			DocumentSource documentSource
	) {
		ChunkStrategy strategy = chunkStrategyMap.getOrDefault(chunkStrategy.getName(), null);

		if (strategy == null) {
			throw new RuntimeException(DocumentExceptionMessage.UNSUPPORTED_CHUNK_STRATEGY);
		}

		try {
			return strategy.getChunkList(documentSource);
		} catch (Exception exception) {
			throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, exception.getMessage());
		}
	}

	SplitService splitService;

	public List<String> getChunkListFromFile(
			File file,
			SplitStrategy splitStrategy
	) {
		try {
			return new ChunkListBuilder(splitService)
					.from(new FileDocumentSource(file))
					.splitStrategy(splitStrategy)
					.forGemini()
					.build();
		} catch (Exception exception) {
			throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR);
		}
	}

	public List<String> getChunkListFromMultipartFile(
			MultipartFile multipartFile,
			SplitStrategy splitStrategy
	) {
		try {
			Document document = FileUtils.toDocument(multipartFile);

			return ChunkListBuilder.formatChunkListForGemini(
					document.metadata(),
					getChunkList(document, splitStrategy)
			);
		} catch (Exception exception) {
			throw new RuntimeException(exception.getMessage());
		}
	}

	DocumentSplitterByParagraphWithOverlapStrategy documentSplitterByParagraphWithOverlapStrategy;

	private List<String> getChunkList(
			Document document,
			SplitStrategy splitStrategy
	) {
		List<String> chunkList = new ArrayList<>();

		List<TextSegment> segments = documentSplitterByParagraphWithOverlapStrategy.getSplitter()
				.split(document);

		for (TextSegment textSegment : segments) {
			chunkList.add(
					ChunkListBuilder.formatTextSegment(textSegment)
			);
		}

		return chunkList;
	}


//	@Deprecated
//	public List<String> getChunkListFromFilePath(
//			String filePathInS3,
//			DocumentSplitter documentSplitter
//	) {
//		try {
//			FileInputStream fis = new FileInputStream(filePathInS3);
//
//			XWPFDocument document = new XWPFDocument(fis);
//			XWPFWordExtractor wordExtractor = new XWPFWordExtractor(document);
//			POIXMLProperties.CoreProperties props =
//					document.getProperties().getCoreProperties();
//
//			HWPFDocument document1 = new HWPFDocument(fis);
//			WordExtractor wordExtractor1 = new WordExtractor(document1);
//
//			System.out.println(props.getCreator());
//			System.out.println(props.getLastModifiedByUser());
//
//			for (XWPFParagraph paragraph : document.getParagraphs()) {
//				System.out.println(" - " + paragraph.getText());
//			}
//
//			document.close();
//		} catch (Exception ignored) {
//		}
//		return null;
//	}

}