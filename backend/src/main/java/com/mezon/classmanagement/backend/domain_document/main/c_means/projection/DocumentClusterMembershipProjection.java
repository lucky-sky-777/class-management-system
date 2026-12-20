package com.mezon.classmanagement.backend.domain_document.main.c_means.projection;

public interface DocumentClusterMembershipProjection {

	Long getDocumentId();

	Integer getClusterIndex();

	Double getMembership();

}
