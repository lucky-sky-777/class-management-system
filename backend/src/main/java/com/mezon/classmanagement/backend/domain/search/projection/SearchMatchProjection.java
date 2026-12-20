package com.mezon.classmanagement.backend.domain.search.projection;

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
