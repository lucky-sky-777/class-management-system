import { apiClient } from "@services/api-client";
import { fetchQuery } from "@services/query-cache";
import type { ResponseDTO } from "@shared/types";

import type { Topic, InterestResponse, UpdateInterestRequest } from "@features/interest/types";

export const interestApi = {
  getTopics: async (): Promise<Topic[]> => {
    return fetchQuery(
      "topics",
      async () => {
        const response = await apiClient.get<ResponseDTO<Topic[]>>("/topics");
        return response.data;
      },
      { staleTime: 5 * 60_000 },
    );
  },

  getUserInterests: async (userId: number): Promise<InterestResponse> => {
    const response = await apiClient.get<ResponseDTO<InterestResponse>>(
      `/interests/users/${userId}`,
    );

    return response.data;
  },

  updateUserInterests: async (
    userId: number,
    request: UpdateInterestRequest,
  ): Promise<InterestResponse> => {
    const response = await apiClient.put<InterestResponse>(
      `/interests/users/${userId}`,
      request,
    );

    return response;
  },
};
