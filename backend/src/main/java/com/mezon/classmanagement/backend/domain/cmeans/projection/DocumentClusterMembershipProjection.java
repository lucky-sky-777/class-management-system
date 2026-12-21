package com.mezon.classmanagement.backend.domain.cmeans.projection;

public interface DocumentClusterMembershipProjection {

	Long getDocumentId();

	Integer getClusterIndex();

	Double getMembership();

}
