package com.mezon.classmanagement.backend.domain.document.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;

public interface DocumentStorageProjection extends IdProjection {

	String getKey();

	String getFileName();

	String getFileExtension();

}
