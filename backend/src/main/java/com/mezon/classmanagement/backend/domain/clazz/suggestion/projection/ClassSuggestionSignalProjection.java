package com.mezon.classmanagement.backend.domain.clazz.suggestion.projection;

public interface ClassSuggestionSignalProjection {

    Long getClassId();

    Long getMemberCount();

    Long getDocumentCount();

    Long getFriendCount();

    String getSampleFriendName();

    Long getFollowingCount();

    Double getVectorSimilarity();

}
