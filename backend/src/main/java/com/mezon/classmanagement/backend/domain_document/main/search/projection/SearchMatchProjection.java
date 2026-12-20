package com.mezon.classmanagement.backend.domain_document.main.search.projection;

public interface SearchMatchProjection {

	Long getDocumentId();

	Long getClassId();

	String getClassName();

	Long getDirectoryId();

	String getDirectoryName();

	Short getChunkIndex();

	String getChunkText();

	Double getScore();

	String getMatchType();

}
