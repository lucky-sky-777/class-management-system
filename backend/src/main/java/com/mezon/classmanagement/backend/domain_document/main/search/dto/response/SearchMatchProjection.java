package com.mezon.classmanagement.backend.domain_document.main.search.dto.response;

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