package com.mezon.classmanagement.backend.infrastructure.tika.parser;

import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import com.mezon.classmanagement.backend.infrastructure.tika.handler.ImageMarkerContentHandler;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.DocumentParser;
import dev.langchain4j.data.document.Metadata;
import org.apache.tika.io.TikaInputStream;
import org.apache.tika.parser.AutoDetectParser;
import org.apache.tika.parser.ParseContext;

import java.io.InputStream;

public class TikaImageMarkerParser implements DocumentParser {
	@Override
	public Document parse(InputStream inputStream) {
		try {
			AutoDetectParser autoDetectParser = new AutoDetectParser();
			org.apache.tika.metadata.Metadata tikaMetadata = new org.apache.tika.metadata.Metadata();
			ParseContext parseContext = new ParseContext();

			// Sử dụng Handler chúng ta vừa viết
			ImageMarkerContentHandler imageMarkerContentHandler = new ImageMarkerContentHandler();

			// Tika bắt đầu đọc file và kích hoạt các sự kiện cho Handler xử lý
			autoDetectParser.parse(TikaInputStream.get(inputStream), imageMarkerContentHandler, tikaMetadata, parseContext);

			// Lấy nội dung đã được chèn thẻ [[IMAGE_ID:...]]
			String finalContent = imageMarkerContentHandler.getParsedText();

			// Lấy Metadata (tuỳ chọn)
			Metadata metadata = new Metadata();
			String fileName = metadata.getString("file_name");//tikaMetadata.get(TikaCoreProperties.RESOURCE_NAME_KEY);
			if (fileName != null) {
				metadata.put("file_name", fileName);
			}

			return Document.from(finalContent, metadata);
		} catch (Exception exception) {
			throw new RuntimeException(DocumentExceptionMessage.PARSE_FAILED, exception);
		}
	}
}