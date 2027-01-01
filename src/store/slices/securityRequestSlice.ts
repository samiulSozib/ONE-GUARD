// store/slices/securityRequestSlice.ts

import {
  ApiError,
  InvoiceResponse,
  QuotationResponse,
  SecurityRequest,
  SecurityRequestsResponse,
  SecurityRequestsState,
  SecurityRequestStats,
  SendInvoicePayload,
  SendQuotationPayload,
  SingleSecurityRequestResponse
} from '@/app/types/securityRequest.type';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';

// Initial state
const initialState: SecurityRequestsState = {
  securityRequests: [],
  selectedSecurityRequest: null,
  loading: false,
  error: null,
  success: false,
  message: null,
  count: 0,
  totalPages: 0,
  currentPage: 1,
  stats: null,
  // Quotation and Invoice states
  quotationSending: false,
  invoiceSending: false,
  quotationData: null,
  invoiceData: null,
};

// API Base URL

// Helper function to handle axios errors
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'An unexpected error occurred';
};

// Async thunk for fetching all security requests
export const fetchSecurityRequests = createAsyncThunk<
  SecurityRequestsResponse,
  { page?: number; limit?: number; status?: string } | void,
  { rejectValue: string }
>(
  'securityRequests/fetchSecurityRequests',
  async (params, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params && params.page) queryParams.append('page', params.page.toString());
      if (params && params.limit) queryParams.append('limit', params.limit.toString());
      if (params && params.status) queryParams.append('status', params.status);

      const url = queryParams.toString()
        ? `${API_BASE_URL}/crf?${queryParams.toString()}`
        : `${API_BASE_URL}/crf`;

      const response = await cmsApi.get<SecurityRequestsResponse>(url);
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for fetching a single security request by ID
export const fetchSecurityRequestById = createAsyncThunk<
  SecurityRequest,
  number,
  { rejectValue: string }
>(
  'securityRequests/fetchSecurityRequestById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SingleSecurityRequestResponse>(
        `${API_BASE_URL}/crf/${id}`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for creating a new security request
export const createSecurityRequest = createAsyncThunk<
  SecurityRequest,
  Partial<SecurityRequest>,
  { rejectValue: string }
>(
  'securityRequests/createSecurityRequest',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<SingleSecurityRequestResponse>(
        `${API_BASE_URL}/crf`,
        formData
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for updating security request status
export const updateSecurityRequestStatus = createAsyncThunk<
  SecurityRequest,
  { id: number; status: SecurityRequest['status']; admin_notes?: string },
  { rejectValue: string }
>(
  'securityRequests/updateSecurityRequestStatus',
  async ({ id, status, admin_notes }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SingleSecurityRequestResponse>(
        `${API_BASE_URL}/crf/${id}/status`,
        { status, admin_notes }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for updating entire security request
export const updateSecurityRequest = createAsyncThunk<
  SecurityRequest,
  { id: number; data: Partial<SecurityRequest> },
  { rejectValue: string }
>(
  'securityRequests/updateSecurityRequest',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SingleSecurityRequestResponse>(
        `${API_BASE_URL}/crf/${id}`,
        data
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for deleting a security request
export const deleteSecurityRequest = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'securityRequests/deleteSecurityRequest',
  async (id, { rejectWithValue }) => {
    try {
      await cmsApi.delete<{ success: boolean }>(`${API_BASE_URL}/crf/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for fetching security request statistics
export const fetchSecurityRequestStats = createAsyncThunk<
  SecurityRequestStats,
  void,
  { rejectValue: string }
>(
  'securityRequests/fetchSecurityRequestStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<{ success: boolean; data: SecurityRequestStats }>(
        `${API_BASE_URL}/crf/stats`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// =============================================
// QUOTATION & INVOICE THUNKS
// =============================================

// Async thunk for sending quotation
export const sendQuotation = createAsyncThunk<
  QuotationResponse,
  SendQuotationPayload,
  { rejectValue: string }
>(
  'securityRequests/sendQuotation',
  async (payload, { rejectWithValue }) => {
    try {
      const { id, ...data } = payload;
      const response = await cmsApi.post<QuotationResponse>(
        `${API_BASE_URL}/crf/${id}/send-quotation`,
        data
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for sending invoice
export const sendInvoice = createAsyncThunk<
  InvoiceResponse,
  SendInvoicePayload,
  { rejectValue: string }
>(
  'securityRequests/sendInvoice',
  async (payload, { rejectWithValue }) => {
    try {
      const { id, ...data } = payload;
      const response = await cmsApi.post<InvoiceResponse>(
        `${API_BASE_URL}/crf/${id}/send-invoice`,
        data
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Security Request slice
const securityRequestSlice = createSlice({
  name: 'securityRequests',
  initialState,
  reducers: {
    clearSelectedSecurityRequest: (state) => {
      state.selectedSecurityRequest = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    setSecurityRequests: (state, action: PayloadAction<SecurityRequest[]>) => {
      state.securityRequests = action.payload;
      state.count = action.payload.length;
    },
    clearStats: (state) => {
      state.stats = null;
    },
    // Quotation and Invoice reducers
    clearQuotationData: (state) => {
      state.quotationData = null;
    },
    clearInvoiceData: (state) => {
      state.invoiceData = null;
    },
    resetQuotationState: (state) => {
      state.quotationSending = false;
      state.quotationData = null;
    },
    resetInvoiceState: (state) => {
      state.invoiceSending = false;
      state.invoiceData = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all security requests
    builder
      .addCase(fetchSecurityRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSecurityRequests.fulfilled, (state, action: PayloadAction<SecurityRequestsResponse>) => {
        state.loading = false;
        state.securityRequests = action.payload.data;
        state.count = action.payload.count;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(fetchSecurityRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch security requests';
      })

    // Fetch single security request
    builder
      .addCase(fetchSecurityRequestById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSecurityRequestById.fulfilled, (state, action: PayloadAction<SecurityRequest>) => {
        state.loading = false;
        state.selectedSecurityRequest = action.payload;
      })
      .addCase(fetchSecurityRequestById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch security request';
      })

    // Create security request
    builder
      .addCase(createSecurityRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSecurityRequest.fulfilled, (state, action: PayloadAction<SecurityRequest>) => {
        state.loading = false;
        state.securityRequests = [action.payload, ...state.securityRequests];
        state.count = state.securityRequests.length;
        state.success = true;
        state.message = 'Security request submitted successfully';
      })
      .addCase(createSecurityRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to submit security request';
      })

    // Update security request status
    builder
      .addCase(updateSecurityRequestStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSecurityRequestStatus.fulfilled, (state, action: PayloadAction<SecurityRequest>) => {
        state.loading = false;
        const index = state.securityRequests.findIndex((securityRequest: SecurityRequest) => securityRequest.id === action.payload.id);
        if (index !== -1) {
          state.securityRequests[index] = action.payload;
        }
        if (state.selectedSecurityRequest?.id === action.payload.id) {
          state.selectedSecurityRequest = action.payload;
        }
        state.success = true;
        state.message = 'Security request status updated successfully';
      })
      .addCase(updateSecurityRequestStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update security request status';
      })

    // Update entire security request
    builder
      .addCase(updateSecurityRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSecurityRequest.fulfilled, (state, action: PayloadAction<SecurityRequest>) => {
        state.loading = false;
        const index = state.securityRequests.findIndex((securityRequest: SecurityRequest) => securityRequest.id === action.payload.id);
        if (index !== -1) {
          state.securityRequests[index] = action.payload;
        }
        if (state.selectedSecurityRequest?.id === action.payload.id) {
          state.selectedSecurityRequest = action.payload;
        }
        state.success = true;
        state.message = 'Security request updated successfully';
      })
      .addCase(updateSecurityRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update security request';
      })

    // Delete security request
    builder
      .addCase(deleteSecurityRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSecurityRequest.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.securityRequests = state.securityRequests.filter((securityRequest: SecurityRequest) => securityRequest.id !== action.payload);
        state.count = state.securityRequests.length;
        if (state.selectedSecurityRequest?.id === action.payload) {
          state.selectedSecurityRequest = null;
        }
        state.success = true;
        state.message = 'Security request deleted successfully';
      })
      .addCase(deleteSecurityRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete security request';
      })

    // Fetch statistics
    builder
      .addCase(fetchSecurityRequestStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSecurityRequestStats.fulfilled, (state, action: PayloadAction<SecurityRequestStats>) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchSecurityRequestStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch statistics';
      })

    // =============================================
    // QUOTATION & INVOICE EXTRA REDUCERS
    // =============================================

    // Send Quotation
    builder
      .addCase(sendQuotation.pending, (state) => {
        state.quotationSending = true;
        state.error = null;
        state.quotationData = null;
      })
      .addCase(sendQuotation.fulfilled, (state, action: PayloadAction<QuotationResponse>) => {
        state.quotationSending = false;
        state.quotationData = action.payload;
        state.success = true;
        state.message = action.payload.message || 'Quotation sent successfully';
      })
      .addCase(sendQuotation.rejected, (state, action) => {
        state.quotationSending = false;
        state.error = action.payload ?? 'Failed to send quotation';
      })

    // Send Invoice
    builder
      .addCase(sendInvoice.pending, (state) => {
        state.invoiceSending = true;
        state.error = null;
        state.invoiceData = null;
      })
      .addCase(sendInvoice.fulfilled, (state, action: PayloadAction<InvoiceResponse>) => {
        state.invoiceSending = false;
        state.invoiceData = action.payload;
        state.success = true;
        state.message = action.payload.message || 'Invoice sent successfully';
      })
      .addCase(sendInvoice.rejected, (state, action) => {
        state.invoiceSending = false;
        state.error = action.payload ?? 'Failed to send invoice';
      });
  },
});

// Export actions
export const {
  clearSelectedSecurityRequest,
  clearError,
  clearMessage,
  setSecurityRequests,
  clearStats,
  clearQuotationData,
  clearInvoiceData,
  resetQuotationState,
  resetInvoiceState,
} = securityRequestSlice.actions;

// Export reducer
export default securityRequestSlice.reducer;
