package com.mezon.classmanagement.backend.common.util;

import lombok.experimental.UtilityClass;

@UtilityClass
public class SuggestionUtils {

    public static final int VECTOR_DIMENSION = 1536;
    public static final double TIME_DECAY_LAMBDA = 0.1;
    private static final double MIN_SQUARED_NORM = 1e-12;

    private static final double SCORE_SCALE = 10000.0;
    private static final int MIN_MATCH_PERCENT = 15;
    private static final int MAX_MATCH_PERCENT = 99;
    private static final double SAME_SCHOOL_SCORE = 0.6;
    private static final double SAME_MAJOR_SCORE = 0.4;

    public static double roundScore(double totalScore) {
        return Math.round(totalScore * SCORE_SCALE) / SCORE_SCALE;
    }

    public static int matchPercent(double totalScore) {
        return totalScore > 0
                ? (int) Math.clamp(Math.round(totalScore * 100.0), MIN_MATCH_PERCENT, MAX_MATCH_PERCENT)
                : 0;
    }

    public static double educationScore(boolean sameSchool, boolean sameMajor) {
        return (sameSchool ? SAME_SCHOOL_SCORE : 0.0) + (sameMajor ? SAME_MAJOR_SCORE : 0.0);
    }

    public static boolean equalsNormalized(String firstValue, String secondValue) {
        if (firstValue == null || secondValue == null) {
            return false;
        }
        String normalizedFirstValue = firstValue.trim();
        String normalizedSecondValue = secondValue.trim();
        return !normalizedFirstValue.isEmpty() && normalizedFirstValue.equalsIgnoreCase(normalizedSecondValue);
    }

    public static boolean hasNonZeroNorm(float[] values) {
        if (values == null || values.length == 0) {
            return false;
        }
        double squaredNorm = 0.0;
        for (float value : values) {
            if (!Float.isFinite(value)) {
                return false;
            }
            squaredNorm += (double) value * value;
        }

        return squaredNorm > MIN_SQUARED_NORM;
    }
}
