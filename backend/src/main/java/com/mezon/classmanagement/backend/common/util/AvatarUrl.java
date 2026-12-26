package com.mezon.classmanagement.backend.common.util;

import java.net.URI;

public final class AvatarUrl {
    private AvatarUrl() {}

    public static boolean valid(String value) {
        if (value == null || value.isEmpty()) return true;
        try {
            URI uri = URI.create(value);
            return value.length() <= 2048 && "https".equalsIgnoreCase(uri.getScheme())
                    && uri.getHost() != null && uri.getUserInfo() == null && uri.getFragment() == null;
        } catch (IllegalArgumentException invalid) {
            return false;
        }
    }
}
