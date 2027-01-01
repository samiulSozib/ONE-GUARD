// app/types/securityRequest.type.ts

export interface SecurityRequest {
  id: number;
  // Client Information
  client_name: string;
  primary_contact: string;
  email: string | null;
  title: string | null;
  phone: string;
  location: string;
  // Facility Information
  facility_name: string | null;
  full_address: string | null;
  facility_type: string | null;
  other_facility_type: string | null;
  property_size: string | null;
  num_buildings: string | null;
  // Security Concerns
  security_concerns: string[];
  prior_incidents: boolean;
  incident_description: string | null;
  high_risk_areas: string | null;
  // Requested Services
  requested_services: string[];
  other_service: string | null;
  // Staffing Requirements
  num_officers: string | null;
  preferred_gender: string | null;
  // Schedule & Coverage
  hours_of_operation: string | null;
  days_needed: string[];
  shift_details: string[];
  other_shift: string | null;
  start_date: string | null;
  duration: string | null;
  // Access & Site Details
  entry_exit_points: string | null;
  parking_areas: string | null;
  available_equipment: string[];
  other_equipment: string | null;
  training_required: boolean;
  // Payment Preferences
  payment_method: string | null;
  billing_frequency: string | null;
  budget_range: string | null;
  // Additional Notes
  additional_notes: string | null;
  // Confirmation
  confirmation_client_name: string;
  confirmation_date: string;
  signature: string;
  // System fields
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  admin_notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityRequestsResponse {
  success: boolean;
  message: string;
  count: number;
  totalPages?: number;
  currentPage?: number;
  data: SecurityRequest[];
}

export interface SingleSecurityRequestResponse {
  success: boolean;
  data: SecurityRequest;
}

export interface MonthlyStat {
  month: string;
  count: number;
}

export interface StatusBreakdown {
  pending: number;
  reviewing: number;
  approved: number;
  rejected: number;
  completed: number;
  cancelled: number;
}

export interface SecurityRequestStats {
  total: number;
  status_breakdown: StatusBreakdown;
  monthly_stats: MonthlyStat[];
}

// =============================================
// QUOTATION & INVOICE TYPES
// =============================================

export interface QuotationService {
  service_name: string;
  quantity: number;
  schedule?: string;
  hours_per_week?: number;
  rate?: number;
  total?: number;
}

export interface SendQuotationPayload {
  id: number;
  services: QuotationService[];
  hourly_rates: number[];
  recommended_solution: string;
  tax_percentage?: number;
  service_fee_percentage?: number;
}

export interface SendInvoicePayload {
  id: number;
  services: QuotationService[];
  hourly_rates: number[];
  tax_percentage?: number;
  due_in_days?: number;
  notes?: string;
}

export interface QuotationResponseData {
  security_request_id: number;
  sent_to: string;
  quotation_number: string;
  total_amount: number;
}

export interface InvoiceResponseData {
  security_request_id: number;
  sent_to: string;
  invoice_number: string;
  total_amount: number;
  due_date: string;
}

export interface QuotationResponse {
  success: boolean;
  message: string;
  data: QuotationResponseData;
}

export interface InvoiceResponse {
  success: boolean;
  message: string;
  data: InvoiceResponseData;
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
}

// Extended SecurityRequestsState with quotation and invoice states
export interface SecurityRequestsState {
  securityRequests: SecurityRequest[];
  selectedSecurityRequest: SecurityRequest | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
  count: number;
  totalPages?: number;
  currentPage?: number;
  stats: SecurityRequestStats | null;
  // Quotation and Invoice states
  quotationSending: boolean;
  invoiceSending: boolean;
  quotationData: QuotationResponse | null;
  invoiceData: InvoiceResponse | null;
}

// Re-export for convenience
export type QuotationSendingState = boolean;
export type InvoiceSendingState = boolean;
