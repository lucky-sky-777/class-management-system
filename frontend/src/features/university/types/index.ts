export interface UniversityItem {
    id: number;
    code: string;
    name: string;
    short_name?: string;
    province_name?: string;
    level?: string;
}

export interface UniversityResponse {
    data: UniversityItem[];
}

export interface UniversitySearchParams {
    keyword?: string;
    page?: number;
    perPage?: number;
}