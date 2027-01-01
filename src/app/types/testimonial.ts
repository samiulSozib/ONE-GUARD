// types/testimonial.types.ts

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  image: string;
  content: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialsResponse {
  success: boolean;
  message: string;
  count: number;
  data: Testimonial[];
}

export interface TestimonialsState {
  testimonials: Testimonial[];
  selectedTestimonial: Testimonial | null;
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