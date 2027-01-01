// store/slices/faqSlice.ts

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';
import { FAQ, FAQsResponse, FAQsState, ApiError } from '@/app/types/faq.types';

// Initial state
const initialState: FAQsState = {
  faqs: [],
  selectedFAQ: null,
  loading: false,
  error: null,
  success: false,
  message: null,
  count: 0
};

// API Base URL

// Type for single FAQ response
interface SingleFAQResponse {
  success: boolean;
  data: FAQ;
}

// Helper function to handle axios errors
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'An unexpected error occurred';
};

// Async thunk for fetching FAQs
export const fetchFAQs = createAsyncThunk<
  FAQsResponse,
  void,
  { rejectValue: string }
>(
  'faqs/fetchFAQs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<FAQsResponse>(`${API_BASE_URL}/faq`);
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for fetching a single FAQ by ID
export const fetchFAQById = createAsyncThunk<
  FAQ,
  number,
  { rejectValue: string }
>(
  'faqs/fetchFAQById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SingleFAQResponse>(
        `${API_BASE_URL}/faq/${id}`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for creating an FAQ
export const createFAQ = createAsyncThunk<
  FAQ,
  FormData,
  { rejectValue: string }
>(
  'faqs/createFAQ',
  async (faqData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<SingleFAQResponse>(
        `${API_BASE_URL}/faq`,
        faqData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for updating an FAQ
export const updateFAQ = createAsyncThunk<
  FAQ,
  { id: number; data: FormData },
  { rejectValue: string }
>(
  'faqs/updateFAQ',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SingleFAQResponse>(
        `${API_BASE_URL}/faq/${id}`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for deleting an FAQ
export const deleteFAQ = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'faqs/deleteFAQ',
  async (id, { rejectWithValue }) => {
    try {
      await cmsApi.delete<{ success: boolean }>(`${API_BASE_URL}/faq/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// FAQ slice
const faqSlice = createSlice({
  name: 'faqs',
  initialState,
  reducers: {
    clearSelectedFAQ: (state) => {
      state.selectedFAQ = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    setFAQs: (state, action: PayloadAction<FAQ[]>) => {
      state.faqs = action.payload;
      state.count = action.payload.length;
    },
    addFAQ: (state, action: PayloadAction<FAQ>) => {
      state.faqs.push(action.payload);
      state.count = state.faqs.length;
    },
    updateFAQInState: (state, action: PayloadAction<FAQ>) => {
      const index = state.faqs.findIndex(f => f.id === action.payload.id);
      if (index !== -1) {
        state.faqs[index] = action.payload;
      }
    },
    removeFAQFromState: (state, action: PayloadAction<number>) => {
      state.faqs = state.faqs.filter(f => f.id !== action.payload);
      state.count = state.faqs.length;
    }
  },
  extraReducers: (builder) => {
    // Fetch all FAQs
    builder
      .addCase(fetchFAQs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFAQs.fulfilled, (state, action: PayloadAction<FAQsResponse>) => {
        state.loading = false;
        state.faqs = action.payload.data;
        state.count = action.payload.count;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(fetchFAQs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch FAQs';
      })

    // Fetch single FAQ
    builder
      .addCase(fetchFAQById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFAQById.fulfilled, (state, action: PayloadAction<FAQ>) => {
        state.loading = false;
        state.selectedFAQ = action.payload;
      })
      .addCase(fetchFAQById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch FAQ';
      })

    // Create FAQ
    builder
      .addCase(createFAQ.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createFAQ.fulfilled, (state, action: PayloadAction<FAQ>) => {
        state.loading = false;
        state.faqs.unshift(action.payload);
        state.count = state.faqs.length;
        state.success = true;
        state.message = 'FAQ created successfully';
      })
      .addCase(createFAQ.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create FAQ';
      })

    // Update FAQ
    builder
      .addCase(updateFAQ.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateFAQ.fulfilled, (state, action: PayloadAction<FAQ>) => {
        state.loading = false;
        const index = state.faqs.findIndex(f => f.id === action.payload.id);
        if (index !== -1) {
          state.faqs[index] = action.payload;
        }
        if (state.selectedFAQ?.id === action.payload.id) {
          state.selectedFAQ = action.payload;
        }
        state.success = true;
        state.message = 'FAQ updated successfully';
      })
      .addCase(updateFAQ.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update FAQ';
      })

    // Delete FAQ
    builder
      .addCase(deleteFAQ.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteFAQ.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.faqs = state.faqs.filter(f => f.id !== action.payload);
        state.count = state.faqs.length;
        if (state.selectedFAQ?.id === action.payload) {
          state.selectedFAQ = null;
        }
        state.success = true;
        state.message = 'FAQ deleted successfully';
      })
      .addCase(deleteFAQ.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete FAQ';
      });
  },
});

// Export actions
export const {
  clearSelectedFAQ,
  clearError,
  clearMessage,
  setFAQs,
  addFAQ,
  updateFAQInState,
  removeFAQFromState
} = faqSlice.actions;

// Export reducer
export default faqSlice.reducer;