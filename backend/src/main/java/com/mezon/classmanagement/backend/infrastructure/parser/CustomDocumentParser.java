package com.mezon.classmanagement.backend.infrastructure.parser;

import dev.langchain4j.data.document.Document;

import java.io.InputStream;

public interface CustomDocumentParser {

	//String extractToFile(InputStream inputStream, String outputFileName) throws Exception;

	Document parse(InputStream inputStream) throws Exception;

}