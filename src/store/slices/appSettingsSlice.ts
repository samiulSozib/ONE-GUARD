// store/slices/appSettingsSlice.ts

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';
import { AppSettings, AppSettingsResponse, AppSettingsState, ApiError } from '@/app/types/app-settings';

// Initial state
const initialState: AppSettingsState = {
  settings: null,
  loading: false,
  error: null,
  success: false,
  message: null
};

// API Base URL


// Helper function to handle axios errors
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'An unexpected error occurred';
};

// Async thunk for fetching app settings
export const fetchAppSettings = createAsyncThunk<
  AppSettings,
  void,
  { rejectValue: string }
>(
  'appSettings/fetchAppSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<AppSettingsResponse>(`${API_BASE_URL}/app-settings`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for updating app settings
export const updateAppSettings = createAsyncThunk<
  AppSettings,
  FormData,
  { rejectValue: string }
>(
  'appSettings/updateAppSettings',
  async (settingsData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<AppSettingsResponse>(
        `${API_BASE_URL}/app-settings`, // ID is usually 1 for singleton
        settingsData,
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

// App Settings slice
const appSettingsSlice = createSlice({
  name: 'appSettings',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    resetSettings: (state) => {
      state.settings = null;
      state.loading = false;
      state.error = null;
      state.success = false;
      state.message = null;
    }
  },
  extraReducers: (builder) => {
    // Fetch app settings
    builder
      .addCase(fetchAppSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAppSettings.fulfilled, (state, action: PayloadAction<AppSettings>) => {
        state.loading = false;
        state.settings = action.payload;
        state.success = true;
        state.message = 'App settings fetched successfully';
      })
      .addCase(fetchAppSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch app settings';
      })

    // Update app settings
    builder
      .addCase(updateAppSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAppSettings.fulfilled, (state, action: PayloadAction<AppSettings>) => {
        state.loading = false;
        state.settings = action.payload;
        state.success = true;
        state.message = 'App settings updated successfully';
      })
      .addCase(updateAppSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update app settings';
      });
  },
});

// Export actions
export const {
  clearError,
  clearMessage,
  resetSettings
} = appSettingsSlice.actions;

// Export reducer
export default appSettingsSlice.reducer;
