package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class DirectoryExceptionMessage {

	public static final String ACCESS_DENIED = "Bạn không có quyền thao tác với thư mục này";
	public static final String ALREADY_EXISTS = "Directory already exists";
	public static final String BLANK_NAME = "Tên thư mục không được để trống";
	public static final String CREATE_FAILED = "Can not create Directory";
	public static final String DELETE_FAILED = "Can not delete Directory";
	public static final String DIRECTORY_DOCUMENT_EXISTS = "DirectoryDocument already exists";
	public static final String DIRECTORY_NOT_EXISTS = "Directory not exists";
	public static final String DOCUMENT_ALREADY_ASSIGNED = "Document already belongs to a directory";
	public static final String MISSING_IN_CLASS = "Directory not exists in class";
	public static final String RENAME_FAILED = "Can not rename Directory";
}
