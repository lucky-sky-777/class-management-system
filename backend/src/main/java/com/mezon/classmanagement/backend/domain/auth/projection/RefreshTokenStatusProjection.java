package com.mezon.classmanagement.backend.domain.auth.projection;

import java.time.Instant;

public interface RefreshTokenStatusProjection {

	Boolean getRevoked();

	Instant getExpiryDate();

}
