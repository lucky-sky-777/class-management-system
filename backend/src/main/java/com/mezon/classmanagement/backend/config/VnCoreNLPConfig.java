package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.constant.VnCoreNLPConstant;
import com.mezon.classmanagement.backend.infrastructure.nlp.stopword.StopWordLoader;
import org.apache.lucene.analysis.CharArraySet;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import vn.pipeline.VnCoreNLP;

@Configuration
public class VnCoreNLPConfig {

	@Bean
	public VnCoreNLP vnCoreNLP()  {
		try {
			return new VnCoreNLP(VnCoreNLPConstant.ANNOTATORS);
		} catch (Exception exception) {
			throw new RuntimeException(exception);
		}
	}

	@Bean
	public CharArraySet VIETNAMESE_STOP_WORDS() {
		try {
			return StopWordLoader.loadStopWords2("nlp/stopword/github/Tarrasch/vietnamese-stopwords/stopwords.txt");
		} catch (Exception exception) {
			throw new RuntimeException(exception);
		}
	}

}