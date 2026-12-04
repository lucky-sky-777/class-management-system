package com.mezon.classmanagement.backend.domain_document.main.friend.suggestion.projection;

public interface CandidateSignalProjection {

    Long getUserId();

    Long getMutualFriendCount();

    Long getSharedClassCount();

    String getSampleClassName();

    Long getSharedGroupCount();

    Boolean getIsFollower();

    Double getVectorSimilarity();

}
