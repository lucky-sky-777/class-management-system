package com.mezon.classmanagement.backend.infrastructure.split.strategy.impl.paragraph;

import com.mezon.classmanagement.backend.infrastructure.chunk.builder.ChunkListBuilder;
import com.mezon.classmanagement.backend.infrastructure.document_source.DocumentSource;
import com.mezon.classmanagement.backend.infrastructure.split.DocumentSplitterService;
import com.mezon.classmanagement.backend.infrastructure.split.strategy.SplitStrategy;
import com.mezon.classmanagement.backend.infrastructure.split.strategy.document_splitter.impl.DocumentSplitterByParagraphWithoutOverlapStrategy;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Component;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component(value = SplitByParagraphWithoutOverlapStrategy.NAME)
public class SplitByParagraphWithoutOverlapStrategy implements SplitStrategy {

	DocumentSplitterService documentSplitterService;

	DocumentSplitterByParagraphWithoutOverlapStrategy documentSplitterByParagraphWithoutOverlapStrategy;

	public static final String NAME = "splitByParagraphWithoutOverlapStrategy";

	@Override
	public String getName() {
		return NAME;
	}

	@Override
	public List<String> getTextList(DocumentSource documentSource) throws Exception {
		return ChunkListBuilder.getChunkList(
				documentSource.toDocument(),
				documentSplitterService.getSplitter(documentSplitterByParagraphWithoutOverlapStrategy)
		);
//		return new ChunkListBuilder()
//				.from(documentSource)
//				.documentSplitter(documentSplitterService.getSplitter(documentSplitterByParagraphWithoutOverlapStrategy))
//				.forGemini()
//				.build();
	}

}