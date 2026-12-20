package com.mezon.classmanagement.backend.domain.search.service;

import com.mezon.classmanagement.backend.domain.search.projection.SearchMatchProjection;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Pure helper functions for search query normalization, deduplication, and Reciprocal Rank Fusion (RRF).
 */
final class SearchResultMerger {

	private SearchResultMerger() {
	}

	static List<SearchMatchProjection> dedupeById(
			List<SearchMatchProjection> rows,
			int max
	) {
		Set<Long> seen = new HashSet<>();
		List<SearchMatchProjection> result = new ArrayList<>();
		for (SearchMatchProjection row : rows) {
			if (seen.add(row.getDocumentId())) {
				result.add(row);
				if (result.size() >= max) break;
			}
		}
		return result;
	}

	static String escapeLike(String value) {
		return value
				.replace("\\", "\\\\")
				.replace("%", "\\%")
				.replace("_", "\\_");
	}

	static String normalizeExact(String value) {
		return value
				.toLowerCase()
				.replaceAll("\\.(pdf|docx?|pptx?|xlsx?|txt|md|csv)$", "")
				.replaceAll("[_\\-]+", " ")
				.replaceAll("\\s+", " ")
				.trim();
	}

	static void mergeRrf(
			Map<Long, Double> rrfScores,
			Map<Long, Double> bestContribution,
			Map<Long, SearchMatchProjection> bestRows,
			List<SearchMatchProjection> rows,
			double weight,
			double rrfK
	) {
		for (int i = 0; i < rows.size(); i++) {
			SearchMatchProjection row = rows.get(i);
			double contribution = weight / (rrfK + i + 1);
			rrfScores.merge(row.getDocumentId(), contribution, Double::sum);
			// keep the row from the highest-contributing channel so match_type remains meaningful
			if (contribution > bestContribution.getOrDefault(row.getDocumentId(), -1.0)) {
				bestContribution.put(row.getDocumentId(), contribution);
				bestRows.put(row.getDocumentId(), row);
			}
		}
	}

}
