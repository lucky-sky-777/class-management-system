export interface Topic {
    id: number;
    name: string;
}

export interface InterestResponse {
    interests: string[];
}

export interface UpdateInterestRequest {
    interests: string[];
}