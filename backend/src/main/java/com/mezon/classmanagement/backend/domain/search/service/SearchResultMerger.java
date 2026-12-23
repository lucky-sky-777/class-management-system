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
			int maximum
	) {
		Set<Long> seen = new HashSet<>();
		List<SearchMatchProjection> result = new ArrayList<>();
		for (SearchMatchProjection searchMatchProjection : rows) {
			if (seen.add(searchMatchProjection.getDocumentId())) {
				result.add(searchMatchProjection);
				if (result.size() >= maximum) break;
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

	static void mergeRrf(
			Map<Long, Double> rrfScores,
			Map<Long, Double> bestContribution,
			Map<Long, SearchMatchProjection> bestRows,
			List<SearchMatchProjection> rows,
			double weight,
			double rrfK
	) {
		for (int index = 0; index < rows.size(); index++) {
			SearchMatchProjection searchMatchProjection = rows.get(index);
			double contribution = weight / (rrfK + index + 1);
			rrfScores.merge(searchMatchProjection.getDocumentId(), contribution, Double::sum);
			// keep the row from the highest-contributing channel so match_type remains meaningful
			if (contribution > bestContribution.getOrDefault(searchMatchProjection.getDocumentId(), -1.0)) {
				bestContribution.put(searchMatchProjection.getDocumentId(), contribution);
				bestRows.put(searchMatchProjection.getDocumentId(), searchMatchProjection);
			}
		}
	}

}
