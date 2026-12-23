package com.mezon.classmanagement.backend.domain.moderation.extractor;

import com.mezon.classmanagement.backend.common.exception.message.DocumentExceptionMessage;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
public class FileTextExtractorFactory {
    private final TxtTextExtractor txtTextExtractor;
    private final DocxTextExtractor docxTextExtractor;
    private final PdfTextExtractor pdfTextExtractor;

    public FileTextExtractorFactory(TxtTextExtractor txtTextExtractor,  DocxTextExtractor docxTextExtractor, PdfTextExtractor pdfTextExtractor) {
        this.txtTextExtractor = txtTextExtractor;
        this.docxTextExtractor = docxTextExtractor;
        this.pdfTextExtractor = pdfTextExtractor;
    }

    public FileTextExtractor getExtractor(MultipartFile multipartFile) {
        String filename = multipartFile.getOriginalFilename();

        if(filename == null || !filename.contains(".")) {
            throw new IllegalArgumentException(DocumentExceptionMessage.MISSING_EXTENSION);
        }

        String extension = filename
                .substring(filename.lastIndexOf(".") +1)
                .toLowerCase();

        return switch (extension) {
            case "txt" -> txtTextExtractor;
            case "pdf" -> pdfTextExtractor;
            case "docx" -> docxTextExtractor;
            default -> throw new IllegalArgumentException(
                    DocumentExceptionMessage.UNSUPPORTED_EXTENSION.formatted(extension)
            );
        };
    }
}
