package com.mezon.classmanagement.backend.domain.document.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;

public interface DocumentCreatorProjection extends IdProjection {

	Long getCreatorUserId();

}
