package com.mezon.classmanagement.backend.domain.auth.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;
import com.mezon.classmanagement.backend.domain_document.component.vector.entity.impl.Vector1536;

public interface UserSuggestionContextProjection extends IdProjection {

	String getSchool();

	String getMajor();

	Vector1536 getEmbedding();

}
