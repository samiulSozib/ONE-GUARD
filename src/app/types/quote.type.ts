// types/quote.types.ts

export interface Quote {
  id: number;
  first_name: string;
  last_name: string;
  company_name: string;
  telephone: string;
  email: string;
  city: string;
  zip_code: string;
  service_type: string;
  service_start_date: string;
  required_hours: string;
  guards_needed: number;
  message: string;
  status: 'pending' | 'contacted' | 'quoted' | 'approved' | 'rejected' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface QuotesResponse {
  success: boolean;
  message: string;
  count: number;
  data: Quote[];
}

export interface SingleQuoteResponse {
  success: boolean;
  data: Quote;
}

export interface QuotesState {
  quotes: Quote[];
  selectedQuote: Quote | null;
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

// Status options for filtering
export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', color: 'yellow' },
  { value: 'contacted', label: 'Contacted', color: 'blue' },
  { value: 'quoted', label: 'Quoted', color: 'purple' },
  { value: 'approved', label: 'Approved', color: 'green' },
  { value: 'rejected', label: 'Rejected', color: 'red' },
  { value: 'completed', label: 'Completed', color: 'gray' },
];

// Service type options
export const SERVICE_TYPE_OPTIONS = [
  "Armed Security Guard",
  "Unarmed Security Guard",
  "Courtesy Vehicle Patrol",
  "Parking Control",
  "Crowd Control",
  "Fire Watch Services",
  "Event Security",
  "Other",
];