package com.mezon.classmanagement.backend.domain.search.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.SearchExceptionMessage;

record SearchCriteria(String query, int size, double minScore) {

	private static final int MAX_QUERY_LENGTH = 200;
	private static final int DEFAULT_LIMIT = 10;
	private static final int MAX_LIMIT = 50;
	private static final double DEFAULT_MIN_SCORE = 0.65;

	static SearchCriteria from(String rawQuery, Integer limit, Double minSimilarity) {
		String query = (rawQuery == null) ? "" : rawQuery.trim();
		if (query.isEmpty()) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					SearchExceptionMessage.EMPTY_QUERY
			);
		}
		if (query.length() > MAX_QUERY_LENGTH) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					SearchExceptionMessage.QUERY_TOO_LONG.formatted(MAX_QUERY_LENGTH)
			);
		}

		int size = (limit == null) ? DEFAULT_LIMIT : limit;
		if (size < 1 || size > MAX_LIMIT) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					SearchExceptionMessage.INVALID_LIMIT.formatted(MAX_LIMIT)
			);
		}

		double minScore = (minSimilarity == null) ? DEFAULT_MIN_SCORE : minSimilarity;
		if (minScore < 0 || minScore > 1) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					SearchExceptionMessage.INVALID_SIMILARITY
			);
		}

		return new SearchCriteria(query, size, minScore);
	}
}
