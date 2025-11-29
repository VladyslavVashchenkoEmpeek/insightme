/**
 * Instagram API Response Types
 * Based on Instagram Graph API documentation
 */

export interface InstagramUserInfo {
  id: string;
  username: string;
  followers_count: number;
}

export interface InstagramPost {
  id: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url?: string;
  permalink: string;
  thumbnail_url?: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
}

export interface InstagramInsightValue {
  value: number;
}

export interface InstagramInsight {
  name: string;
  period?: string;
  values: InstagramInsightValue[];
  title?: string;
  description?: string;
  id?: string;
}

export interface InstagramMediaResponse {
  data: InstagramPost[];
  paging?: {
    cursors?: {
      before?: string;
      after?: string;
    };
    next?: string;
    previous?: string;
  };
}

export interface InstagramInsightsResponse {
  data: InstagramInsight[];
}

export interface InstagramUserInfoResponse {
  id: string;
  username: string;
  followers_count: number;
}

export interface InstagramError {
  message: string;
  type: string;
  code: number;
  fbtrace_id: string;
}

export interface InstagramErrorResponse {
  error: InstagramError;
}

/**
 * Type guard to check if error is an Axios error with response data
 */
export function isAxiosError(error: unknown): error is {
  response?: { data?: any; status?: number };
  message: string;
  code?: string;
} {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as any).message === 'string'
  );
}
