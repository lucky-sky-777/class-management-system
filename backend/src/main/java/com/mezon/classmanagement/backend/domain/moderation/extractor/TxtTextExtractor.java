package com.mezon.classmanagement.backend.domain.moderation.extractor;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

//TxtTextExtractor implemets FileTextExtract
@Component
public class TxtTextExtractor implements FileTextExtractor{

    @Override
    public String extract(MultipartFile multipartFile) throws IOException {
        return new String(
                multipartFile.getBytes(),
                StandardCharsets.UTF_8
        );
    }
}
