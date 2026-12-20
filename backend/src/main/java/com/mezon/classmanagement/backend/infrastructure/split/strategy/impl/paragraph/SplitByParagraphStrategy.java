package com.mezon.classmanagement.backend.infrastructure.split.strategy.impl.paragraph;

import com.mezon.classmanagement.backend.config.SplitConfig;
import com.mezon.classmanagement.backend.infrastructure.chunk.builder.ChunkListBuilder;
import com.mezon.classmanagement.backend.infrastructure.document_source.DocumentSource;
import com.mezon.classmanagement.backend.infrastructure.split.DocumentSplitterService;
import com.mezon.classmanagement.backend.infrastructure.split.strategy.SplitStrategy;
import com.mezon.classmanagement.backend.infrastructure.split.strategy.document_splitter.impl.DocumentSplitterByParagraphWithOverlapStrategy;
import dev.langchain4j.data.document.DocumentSplitter;
import dev.langchain4j.data.document.splitter.DocumentByParagraphSplitter;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Component;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component(value = SplitByParagraphStrategy.NAME)
public class SplitByParagraphStrategy implements SplitStrategy {

	DocumentSplitterService documentSplitterService;

	DocumentSplitterByParagraphWithOverlapStrategy documentSplitterByParagraphWithOverlapStrategy;

	public static final String NAME = "splitByParagraphStrategy";

	@Override
	public String getName() {
		return NAME;
	}

	@Override
	public List<String> getTextList(DocumentSource documentSource) throws Exception {
		return ChunkListBuilder.getChunkList(
				documentSource.toDocument(),
				documentSplitterService.getSplitter(documentSplitterByParagraphWithOverlapStrategy)
		);
	}

}