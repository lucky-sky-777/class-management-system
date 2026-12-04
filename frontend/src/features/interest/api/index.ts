import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";

import type { Topic, InterestResponse, UpdateInterestRequest } from "@features/interest/types";

export const interestApi = {
  getTopics: async (): Promise<Topic[]> => {
    const response = await apiClient.get<ResponseDTO<Topic[]>>("/topics");

    return response.data;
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
