package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class SearchExceptionMessage {

	public static final String EMPTY_QUERY = "Từ khóa tìm kiếm không được để trống";
	public static final String HISTORY_NOT_FOUND = "Không tìm thấy lịch sử tìm kiếm";
	public static final String INVALID_LIMIT = "limit phải trong khoảng 1 - %s";
	public static final String INVALID_MODE = "mode phải là semantic, keyword, exact, autotag hoặc hybrid";
	public static final String INVALID_SIMILARITY = "minSimilarity phải trong khoảng 0 - 1";
	public static final String QUERY_TOO_LONG = "Từ khóa tối đa %s ký tự";
}
