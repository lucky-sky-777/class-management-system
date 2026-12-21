package com.mezon.classmanagement.backend.infrastructure.split.strategy;

import com.mezon.classmanagement.backend.infrastructure.document_source.DocumentSource;

import java.util.List;

public interface SplitStrategy {

	String getName();

	//DocumentSplitter getSplitter();
	List<String> getTextList(DocumentSource documentSource) throws Exception;

}