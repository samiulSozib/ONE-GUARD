// store/slices/quoteSlice.ts

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';
import { Quote, QuotesResponse, QuotesState, ApiError, SingleQuoteResponse } from '@/app/types/quote.type';

// Initial state
const initialState: QuotesState = {
  quotes: [],
  selectedQuote: null,
  loading: false,
  error: null,
  success: false,
  message: null,
  count: 0
};

// API Base URL

// Helper function to handle axios errors
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'An unexpected error occurred';
};

// Async thunk for fetching quotes
export const fetchQuotes = createAsyncThunk<
  QuotesResponse,
  void,
  { rejectValue: string }
>(
  'quotes/fetchQuotes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<QuotesResponse>(`${API_BASE_URL}/quote-requests`);
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for fetching a single quote by ID
export const fetchQuoteById = createAsyncThunk<
  Quote,
  number,
  { rejectValue: string }
>(
  'quotes/fetchQuoteById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SingleQuoteResponse>(
        `${API_BASE_URL}/quote-requests/${id}`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for updating quote status
export const updateQuoteStatus = createAsyncThunk<
  Quote,
  { id: number; status: string },
  { rejectValue: string }
>(
  'quotes/updateQuoteStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SingleQuoteResponse>(
        `${API_BASE_URL}/quote-requests/${id}/status`,
        { status }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for deleting a quote
export const deleteQuote = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'quotes/deleteQuote',
  async (id, { rejectWithValue }) => {
    try {
      await cmsApi.delete<{ success: boolean }>(`${API_BASE_URL}/quote-requests/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Quote slice
const quoteSlice = createSlice({
  name: 'quotes',
  initialState,
  reducers: {
    clearSelectedQuote: (state) => {
      state.selectedQuote = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    setQuotes: (state, action: PayloadAction<Quote[]>) => {
      state.quotes = action.payload;
      state.count = action.payload.length;
    }
  },
  extraReducers: (builder) => {
    // Fetch all quotes
    builder
      .addCase(fetchQuotes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuotes.fulfilled, (state, action: PayloadAction<QuotesResponse>) => {
        state.loading = false;
        state.quotes = action.payload.data;
        state.count = action.payload.count;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(fetchQuotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch quotes';
      })

    // Fetch single quote
    builder
      .addCase(fetchQuoteById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuoteById.fulfilled, (state, action: PayloadAction<Quote>) => {
        state.loading = false;
        state.selectedQuote = action.payload;
      })
      .addCase(fetchQuoteById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch quote';
      })

    // Update quote status
    builder
      .addCase(updateQuoteStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateQuoteStatus.fulfilled, (state, action: PayloadAction<Quote>) => {
        state.loading = false;
        const index = state.quotes.findIndex(q => q.id === action.payload.id);
        if (index !== -1) {
          state.quotes[index] = action.payload;
        }
        if (state.selectedQuote?.id === action.payload.id) {
          state.selectedQuote = action.payload;
        }
        state.success = true;
        state.message = 'Quote status updated successfully';
      })
      .addCase(updateQuoteStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update quote status';
      })

    // Delete quote
    builder
      .addCase(deleteQuote.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteQuote.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.quotes = state.quotes.filter(q => q.id !== action.payload);
        state.count = state.quotes.length;
        if (state.selectedQuote?.id === action.payload) {
          state.selectedQuote = null;
        }
        state.success = true;
        state.message = 'Quote deleted successfully';
      })
      .addCase(deleteQuote.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete quote';
      });
  },
});

// Export actions
export const {
  clearSelectedQuote,
  clearError,
  clearMessage,
  setQuotes
} = quoteSlice.actions;

// Export reducer
export default quoteSlice.reducer;