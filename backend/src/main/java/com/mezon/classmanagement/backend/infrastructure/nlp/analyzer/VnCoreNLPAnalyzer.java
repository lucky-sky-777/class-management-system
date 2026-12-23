package com.mezon.classmanagement.backend.infrastructure.nlp.analyzer;

import com.mezon.classmanagement.backend.infrastructure.nlp.filter.UrlFilter;
import com.mezon.classmanagement.backend.infrastructure.nlp.tokenizer.VnCoreNLPTokenizer;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.apache.lucene.analysis.Analyzer;
import org.apache.lucene.analysis.CharArraySet;
import org.apache.lucene.analysis.LowerCaseFilter;
import org.apache.lucene.analysis.StopFilter;
import org.apache.lucene.analysis.TokenStream;
import org.springframework.stereotype.Component;
import vn.pipeline.VnCoreNLP;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class VnCoreNLPAnalyzer extends Analyzer {

	VnCoreNLP vnCoreNLP;

	CharArraySet VIETNAMESE_STOP_WORDS;

	@Override
	protected TokenStreamComponents createComponents(String fieldName) {
		VnCoreNLPTokenizer vnCoreNLPTokenizer = new VnCoreNLPTokenizer(vnCoreNLP);

		TokenStream tokenStream = new LowerCaseFilter(vnCoreNLPTokenizer);

		tokenStream = new UrlFilter(tokenStream);
		tokenStream = new StopFilter(tokenStream, VIETNAMESE_STOP_WORDS);

		return new TokenStreamComponents(vnCoreNLPTokenizer, tokenStream);
	}

}