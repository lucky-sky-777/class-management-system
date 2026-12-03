import { apiClient } from "@services/api-client";

import type {
  UniversityResponse,
  UniversitySearchParams,
} from "@features/university/types";

export const universityApi = {
  getUniversities: async (
    params: UniversitySearchParams = {},
  ): Promise<UniversityResponse> => {
    const query = new URLSearchParams({
      page: String(params.page ?? 1),
      perPage: String(params.perPage ?? 10),
    });

    if (params.keyword?.trim()) {
      query.set("keyword", params.keyword.trim());
    }

    return apiClient.get<UniversityResponse>(
      `/public/universities?${query.toString()}`,
    );
  },
};
