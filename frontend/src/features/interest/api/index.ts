import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type {
  Topic,
  InterestResponse,
  UpdateInterestRequest,
} from "@features/interest/types";

export const interestApi = {
  getTopics: async (signal?: AbortSignal): Promise<Topic[]> => {
    const response = await apiClient.get<ResponseDTO<Topic[]>>("/topics", {
      signal,
    });
    return response.data || [];
  },

  getUserInterests: async (
    userId: number,
    signal?: AbortSignal,
  ): Promise<InterestResponse> => {
    const response = await apiClient.get<ResponseDTO<InterestResponse>>(
      `/interests/users/${userId}`,
      { signal },
    );
    return response.data;
  },

  updateUserInterests: async (
    userId: number,
    request: UpdateInterestRequest,
  ): Promise<InterestResponse> => {
    const response = await apiClient.put<
      ResponseDTO<InterestResponse> | InterestResponse
    >(`/interests/users/${userId}`, request);
    if ("data" in response && response.data) {
      return response.data;
    }
    return response as InterestResponse;
  },
};
