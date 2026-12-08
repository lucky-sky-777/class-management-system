package com.mezon.classmanagement.backend.common.env;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Getter
@Component
public class DlplEnv {

    @Value("${dlpl.api-url}")
    private String apiUrl;

    @Value("${dlpl.api-key}")
    private String apiKey;
}