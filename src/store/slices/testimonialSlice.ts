// store/slices/testimonialsSlice.ts

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';
import { Testimonial, TestimonialsResponse, TestimonialsState, ApiError } from '@/app/types/testimonial';

// Initial state
const initialState: TestimonialsState = {
  testimonials: [],
  selectedTestimonial: null,
  loading: false,
  error: null,
  success: false,
  message: null,
  count: 0
};

// API Base URL - you can move this to environment variables

// Type for single testimonial response
interface SingleTestimonialResponse {
  success: boolean;
  data: Testimonial;
}

// Helper function to handle axios errors
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'An unexpected error occurred';
};

// Async thunk for fetching testimonials
export const fetchTestimonials = createAsyncThunk<
  TestimonialsResponse,
  void,
  { rejectValue: string }
>(
  'testimonials/fetchTestimonials',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<TestimonialsResponse>(`${API_BASE_URL}/testimonials`);
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for fetching a single testimonial by ID
export const fetchTestimonialById = createAsyncThunk<
  Testimonial,
  number,
  { rejectValue: string }
>(
  'testimonials/fetchTestimonialById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SingleTestimonialResponse>(
        `${API_BASE_URL}/testimonials/${id}`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for creating a testimonial
export const createTestimonial = createAsyncThunk<
  Testimonial,
  FormData,
  { rejectValue: string }
>(
  'testimonials/createTestimonial',
  async (testimonialData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<SingleTestimonialResponse>(
        `${API_BASE_URL}/testimonials`,
        testimonialData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for updating a testimonial
export const updateTestimonial = createAsyncThunk<
  Testimonial,
  { id: number; data: FormData },
  { rejectValue: string }
>(
  'testimonials/updateTestimonial',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SingleTestimonialResponse>(
        `${API_BASE_URL}/testimonials/${id}`,
        data,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for deleting a testimonial
export const deleteTestimonial = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'testimonials/deleteTestimonial',
  async (id, { rejectWithValue }) => {
    try {
      await cmsApi.delete<{ success: boolean }>(`${API_BASE_URL}/testimonials/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Testimonials slice
const testimonialsSlice = createSlice({
  name: 'testimonials',
  initialState,
  reducers: {
    clearSelectedTestimonial: (state) => {
      state.selectedTestimonial = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    setTestimonials: (state, action: PayloadAction<Testimonial[]>) => {
      state.testimonials = action.payload;
      state.count = action.payload.length;
    },
    addTestimonial: (state, action: PayloadAction<Testimonial>) => {
      state.testimonials.push(action.payload);
      state.count = state.testimonials.length;
    },
    updateTestimonialInState: (state, action: PayloadAction<Testimonial>) => {
      const index = state.testimonials.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.testimonials[index] = action.payload;
      }
    },
    removeTestimonialFromState: (state, action: PayloadAction<number>) => {
      state.testimonials = state.testimonials.filter(t => t.id !== action.payload);
      state.count = state.testimonials.length;
    }
  },
  extraReducers: (builder) => {
    // Fetch all testimonials
    builder
      .addCase(fetchTestimonials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTestimonials.fulfilled, (state, action: PayloadAction<TestimonialsResponse>) => {
        state.loading = false;
        state.testimonials = action.payload.data;
        state.count = action.payload.count;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(fetchTestimonials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch testimonials';
      })

    // Fetch single testimonial
    builder
      .addCase(fetchTestimonialById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTestimonialById.fulfilled, (state, action: PayloadAction<Testimonial>) => {
        state.loading = false;
        state.selectedTestimonial = action.payload;
      })
      .addCase(fetchTestimonialById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch testimonial';
      })

    // Create testimonial
    builder
      .addCase(createTestimonial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTestimonial.fulfilled, (state, action: PayloadAction<Testimonial>) => {
        state.loading = false;
        state.testimonials.unshift(action.payload);
        state.count = state.testimonials.length;
        state.success = true;
        state.message = 'Testimonial created successfully';
      })
      .addCase(createTestimonial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create testimonial';
      })

    // Update testimonial
    builder
      .addCase(updateTestimonial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTestimonial.fulfilled, (state, action: PayloadAction<Testimonial>) => {
        state.loading = false;
        const index = state.testimonials.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.testimonials[index] = action.payload;
        }
        if (state.selectedTestimonial?.id === action.payload.id) {
          state.selectedTestimonial = action.payload;
        }
        state.success = true;
        state.message = 'Testimonial updated successfully';
      })
      .addCase(updateTestimonial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update testimonial';
      })

    // Delete testimonial
    builder
      .addCase(deleteTestimonial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTestimonial.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.testimonials = state.testimonials.filter(t => t.id !== action.payload);
        state.count = state.testimonials.length;
        if (state.selectedTestimonial?.id === action.payload) {
          state.selectedTestimonial = null;
        }
        state.success = true;
        state.message = 'Testimonial deleted successfully';
      })
      .addCase(deleteTestimonial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete testimonial';
      });
  },
});

// Export actions
export const {
  clearSelectedTestimonial,
  clearError,
  clearMessage,
  setTestimonials,
  addTestimonial,
  updateTestimonialInState,
  removeTestimonialFromState
} = testimonialsSlice.actions;

// Export reducer
export default testimonialsSlice.reducer;