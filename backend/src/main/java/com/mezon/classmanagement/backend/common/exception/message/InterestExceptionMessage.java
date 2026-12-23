package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class InterestExceptionMessage {

	public static final String BLANK_SLUG = "Slug không được để trống";
	public static final String BLANK_TOPIC_NAME = "Tên topic không được để trống";
	public static final String CANNOT_UPDATE_INTERESTS = "Cannot update another user's interests";
	public static final String EMPTY_INTERESTS = "Lĩnh vực quan tâm không được để trống";
	public static final String MISSING_TOPICS = "Một hoặc nhiều Topic ID không tồn tại";
	public static final String NULL_TOPICS = "Danh sách topic không được để null";
	public static final String TOPIC_EXISTS = "Topic already exists";
	public static final String TOPIC_NOT_FOUND = "Topic not found";
}
