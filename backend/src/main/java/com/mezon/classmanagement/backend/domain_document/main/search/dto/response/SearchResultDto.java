package com.mezon.classmanagement.backend.domain_document.main.search.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.mezon.classmanagement.backend.domain_document.main.document.entity.Document;
import com.mezon.classmanagement.backend.domain_document.main.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain_document.main.search.projection.SearchMatchProjection;
import com.mezon.classmanagement.backend.domain_document.main.search.projection.SearchResultProjection;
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

    Long classId;
    String className;
    Long directoryId;
    String directoryName;
    Short chunkIndex;
    String chunkText;
    Double score;
    String matchType;

    public static SearchResultDto from(
            DocumentDetailProjection doc,
            SearchMatchProjection match,
            Double finalScore
    ) {
        return SearchResultDto.builder()
                .id(doc.getId())
                .title(doc.getTitle())
                .description(doc.getDescription())
                .fileName(doc.getFileName())
                .viewCount(doc.getViewCount())
                .downloadCount(doc.getDownloadCount())
                .bookmarkCount(doc.getBookmarkCount())
                .isBookmarked(doc.getIsBookmarked())
                .creatorUserId(doc.getCreatorUserId())
                .creatorDisplayName(doc.getCreatorDisplayName())
                .creatorAvatarUrl(doc.getCreatorAvatarUrl())
                .createdAt(doc.getCreatedAt())
                .status(doc.getStatus())
                .classId(match.getClassId())
                .className(match.getClassName())
                .directoryId(match.getDirectoryId())
                .directoryName(match.getDirectoryName())
                .chunkIndex(match.getChunkIndex())
                .chunkText(truncateSnippet(match.getChunkText(), 300))
                .score(finalScore)
                .matchType(match.getMatchType())
                .build();
    }

    private static String truncateSnippet(String text, int maxLength) {
        if (text == null || text.length() <= maxLength) {
            return text;
        }
        return text.substring(0, maxLength).trim() + "...";
    }

}