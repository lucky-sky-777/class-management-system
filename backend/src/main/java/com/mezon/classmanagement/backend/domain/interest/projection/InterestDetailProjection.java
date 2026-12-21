package com.mezon.classmanagement.backend.domain.interest.projection;

import com.mezon.classmanagement.backend.common.projection.IdProjection;

public interface InterestDetailProjection extends IdProjection, InterestTopicsProjection {

	Long getUserId();

}
