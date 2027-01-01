// types/faq.types.ts

export interface FAQ {
  id: number;
  question: string;
  answer: string;
  category?: string;
  order?: number;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FAQsResponse {
  success: boolean;
  message: string;
  count: number;
  data: FAQ[];
}

export interface FAQsState {
  faqs: FAQ[];
  selectedFAQ: FAQ | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
  count: number;
}

// API Error response type
export interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message: string;
}