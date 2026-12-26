package com.mezon.classmanagement.backend.domain.search.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.search.projection.SearchMatchProjection;
import com.mezon.classmanagement.backend.domain.search.projection.SearchResultProjection;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.experimental.FieldDefaults;

import java.time.Instant;

@Getter
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SearchResultDto implements SearchResultProjection {

    Long id;
    String title;
    String description;
    String fileName;
    Long viewCount;
    Long downloadCount;
    Long bookmarkCount;
    Boolean isBookmarked;
    Long creatorUserId;
    String creatorDisplayName;
    String creatorAvatarUrl;
    Instant createdAt;
    Document.Status status;
    Document.EmbeddingStatus embeddingStatus;

    Long classId;
    String className;
    Long directoryId;
    String directoryName;
    Short chunkIndex;
    String chunkText;
    Double score;
    String matchType;

    public static SearchResultDto from(
            DocumentDetailProjection documentDetailProjection,
            SearchMatchProjection searchMatchProjection,
            Double finalScore
    ) {
        return SearchResultDto.builder()
                .id(documentDetailProjection.getId())
                .title(documentDetailProjection.getTitle())
                .description(documentDetailProjection.getDescription())
                .fileName(documentDetailProjection.getFileName())
                .viewCount(documentDetailProjection.getViewCount())
                .downloadCount(documentDetailProjection.getDownloadCount())
                .bookmarkCount(documentDetailProjection.getBookmarkCount())
                .isBookmarked(documentDetailProjection.getIsBookmarked())
                .creatorUserId(documentDetailProjection.getCreatorUserId())
                .creatorDisplayName(documentDetailProjection.getCreatorDisplayName())
                .creatorAvatarUrl(documentDetailProjection.getCreatorAvatarUrl())
                .createdAt(documentDetailProjection.getCreatedAt())
                .status(documentDetailProjection.getStatus())
                .embeddingStatus(documentDetailProjection.getEmbeddingStatus())
                .classId(searchMatchProjection.getClassId())
                .className(searchMatchProjection.getClassName())
                .directoryId(searchMatchProjection.getDirectoryId())
                .directoryName(searchMatchProjection.getDirectoryName())
                .chunkIndex(searchMatchProjection.getChunkIndex())
                .chunkText(truncateSnippet(searchMatchProjection.getChunkText(), 300))
                .score(finalScore)
                .matchType(searchMatchProjection.getMatchType())
                .build();
    }

    private static String truncateSnippet(String text, int maxLength) {
        if (text == null || text.length() <= maxLength) {
            return text;
        }

        return text.substring(0, maxLength).trim() + "...";
    }

}