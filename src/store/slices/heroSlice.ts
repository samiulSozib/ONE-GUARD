// store/slices/heroSlice.ts

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';
import { 
  HeroSection, 
  HeroSectionResponse, 
  HeroSectionState, 
  ApiError,
  ParsedHeroSection,
  HeroBadge
} from '@/app/types/hero.type';

// Initial state
const initialState: HeroSectionState = {
  hero: null,
  loading: false,
  error: null,
  success: false,
  message: null
};

// API Base URL

// Helper function to parse badges from JSON string
const parseBadges = (badgesString: string): HeroBadge[] => {
  try {
    // Remove extra quotes if present
    const cleaned = badgesString.replace(/^"|"$/g, '').replace(/\\"/g, '"');
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('Error parsing badges:', error);
    return [];
  }
};

// Helper function to stringify badges for API
const stringifyBadges = (badges: HeroBadge[]): string => {
  return JSON.stringify(badges);
};

// Helper function to handle axios errors
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'An unexpected error occurred';
};

// Async thunk for fetching hero section
export const fetchHeroSection = createAsyncThunk<
  ParsedHeroSection,
  void,
  { rejectValue: string }
>(
  'hero/fetchHeroSection',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<HeroSectionResponse>(`${API_BASE_URL}/hero`);
      const data = response.data.data;
      
      // Parse badges from JSON string
      const parsedHero: ParsedHeroSection = {
        ...data,
        badges: parseBadges(data.badges)
      };
      
      return parsedHero;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Async thunk for updating hero section
export const updateHeroSection = createAsyncThunk<
  ParsedHeroSection,
  FormData,
  { rejectValue: string }
>(
  'hero/updateHeroSection',
  async (heroData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<HeroSectionResponse>(
        `${API_BASE_URL}/hero`, // ID is usually 1 for singleton
        heroData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      const data = response.data.data;
      
      // Parse badges from JSON string
      const parsedHero: ParsedHeroSection = {
        ...data,
        badges: parseBadges(data.badges)
      };
      
      return parsedHero;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Hero Section slice
const heroSlice = createSlice({
  name: 'hero',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    resetHero: (state) => {
      state.hero = null;
      state.loading = false;
      state.error = null;
      state.success = false;
      state.message = null;
    }
  },
  extraReducers: (builder) => {
    // Fetch hero section
    builder
      .addCase(fetchHeroSection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHeroSection.fulfilled, (state, action: PayloadAction<ParsedHeroSection>) => {
        state.loading = false;
        state.hero = action.payload;
        state.success = true;
        state.message = 'Hero section fetched successfully';
      })
      .addCase(fetchHeroSection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch hero section';
      })

    // Update hero section
    builder
      .addCase(updateHeroSection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateHeroSection.fulfilled, (state, action: PayloadAction<ParsedHeroSection>) => {
        state.loading = false;
        state.hero = action.payload;
        state.success = true;
        state.message = 'Hero section updated successfully';
      })
      .addCase(updateHeroSection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update hero section';
      });
  },
});

// Export actions
export const {
  clearError,
  clearMessage,
  resetHero
} = heroSlice.actions;

// Export reducer
export default heroSlice.reducer;