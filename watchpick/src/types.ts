export type Mode = 'movie'|'tv';
export type Answers = Record<string,string>;


export interface RecommendationResult {
title: string;
poster?: string | null;
why?: string;
trailer?: string | null;
raw?: any;
}