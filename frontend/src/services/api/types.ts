import type { components, paths } from "./generated/schema";

export type ApiPaths = paths;
export type ApiSchemas = components["schemas"];

export type FieldErrorDto = ApiSchemas["FieldErrorDto"];
export type PageMetaDto = ApiSchemas["PageMeta"];
export type ResponseMetaDto = ApiSchemas["ResponseMeta"];

export type TopicDto = ApiSchemas["TopicDto"];
export type InterestDto = ApiSchemas["InterestDto"];
export type UpdateInterestRequestDto = ApiSchemas["UpdateInterestRequest"];

export type AuthTokensDto = ApiSchemas["AuthTokens"];
export type UserDto = ApiSchemas["UserDto"];
export type UserProfileDto = ApiSchemas["UserProfileDto"];
export type UserProfileStatsDto = ApiSchemas["UserProfileStatsDto"];
export type ClassSummaryDto = ApiSchemas["ClassSummaryDto"];
export type ClassMemberDto = ApiSchemas["ClassMemberDto"];
export type DirectoryDto = ApiSchemas["DirectoryDto"];
export type DocumentDetailDto = ApiSchemas["DocumentDetailDto"];
export type DocumentPreviewUrlDto = ApiSchemas["DocumentPreviewUrlDto"];
export type SearchHistoryDto = ApiSchemas["SearchHistoryDto"];
export type RagAnswerDto = ApiSchemas["RagAnswerDto"];
export type RagChatHistoryDto = ApiSchemas["RagChatHistoryDto"];
export type FriendSummaryDto = ApiSchemas["FriendSummaryDto"];
export type FriendshipStatusDto = ApiSchemas["FriendshipStatus"];
export type FriendshipStatusResponseDto = ApiSchemas["FriendshipStatusResponseDto"];
export type FriendSuggestionDto = ApiSchemas["FriendSuggestionDto"];
