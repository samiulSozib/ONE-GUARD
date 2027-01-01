// store/slices/sectionSlice.ts

import {
  ApiError,
  ParsedSection,
  ParsedSectionItem,
  Section,
  SectionFormData,
  SectionItem,
  SectionsResponse,
  SectionState,
  SingleSectionResponse
} from '@/app/types/section.type';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';

// Initial state
const initialState: SectionState = {
  sections: [],
  selectedSection: null,
  selectedSectionItem: null,
  loading: false,
  error: null,
  success: false,
  message: null,
  count: 0
};

// API Base URL


// Helper function to parse features from JSON string
const parseFeatures = (featuresString: string | null): string[] => {
  if (!featuresString) return [];
  try {
    // Handle empty string cases
    if (featuresString === '""' || featuresString === '') return [];

    // Remove extra quotes if present
    const cleaned = featuresString.replace(/^"|"$/g, '').replace(/\\"/g, '"');
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('Error parsing features:', error);
    return [];
  }
};

// Helper function to parse section data
const parseSection = (section: Section): ParsedSection => {
  return {
    ...section,
    sectionitems: section.sectionitems?.map(item => ({
      ...item,
      features: parseFeatures(item.features)
    })) || []
  };
};

// Helper function to handle axios errors
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'An unexpected error occurred';
};

// ============= SECTION ACTIONS =============

// Fetch all sections
export const fetchSections = createAsyncThunk<
  ParsedSection[],
  void,
  { rejectValue: string }
>(
  'sections/fetchSections',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SectionsResponse>(`${API_BASE_URL}/sections`);
      return response.data.data.map(parseSection);
    } catch (error) {
      console.log(error)
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Fetch single section by ID
export const fetchSectionById = createAsyncThunk<
  ParsedSection,
  number,
  { rejectValue: string }
>(
  'sections/fetchSectionById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SingleSectionResponse>(
        `${API_BASE_URL}/sections/${id}`
      );
      return parseSection(response.data.data);
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Create section
export const createSection = createAsyncThunk<
  ParsedSection,
  SectionFormData,
  { rejectValue: string }
>(
  'sections/createSection',
  async (sectionData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<SingleSectionResponse>(
        `${API_BASE_URL}/sections`,
        sectionData
      );
      return parseSection(response.data.data);
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Update section
export const updateSection = createAsyncThunk<
  ParsedSection,
  { id: number; data: SectionFormData },
  { rejectValue: string }
>(
  'sections/updateSection',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SingleSectionResponse>(
        `${API_BASE_URL}/sections/${id}`,
        data
      );
      return parseSection(response.data.data);
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Delete section
export const deleteSection = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'sections/deleteSection',
  async (id, { rejectWithValue }) => {
    try {
      await cmsApi.delete<{ success: boolean }>(`${API_BASE_URL}/sections/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Update section status
export const updateSectionStatus = createAsyncThunk<
  ParsedSection,
  { id: number; status: boolean },
  { rejectValue: string }
>(
  'sections/updateSectionStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.patch<SingleSectionResponse>(
        `${API_BASE_URL}/sections/${id}/status`,
        { status }
      );
      return parseSection(response.data.data);
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// ============= SECTION ITEMS ACTIONS =============

// Fetch section items by section ID
export const fetchSectionItems = createAsyncThunk<
  ParsedSectionItem[],
  number,
  { rejectValue: string }
>(
  'sections/fetchSectionItems',
  async (sectionId, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SingleSectionResponse>(
        `${API_BASE_URL}/sections/${sectionId}`
      );
      return response.data.data.sectionitems?.map(item => ({
        ...item,
        features: parseFeatures(item.features)
      })) || [];
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Create section item
export const createSectionItem = createAsyncThunk<
  ParsedSectionItem,
  FormData,
  { rejectValue: string }
>(
  'sections/createSectionItem',
  async (itemData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<{ success: boolean; data: SectionItem }>(
        `${API_BASE_URL}/sections/section-items`,
        itemData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return {
        ...response.data.data,
        features: parseFeatures(response.data.data.features)
      };
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Update section item
export const updateSectionItem = createAsyncThunk<
  ParsedSectionItem,
  { id: number; data: FormData },
  { rejectValue: string }
>(
  'sections/updateSectionItem',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<{ success: boolean; data: SectionItem }>(
        `${API_BASE_URL}/sections/section-items/${id}`,
        data,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return {
        ...response.data.data,
        features: parseFeatures(response.data.data.features)
      };
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Delete section item
export const deleteSectionItem = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'sections/deleteSectionItem',
  async (id, { rejectWithValue }) => {
    try {
      await cmsApi.delete<{ success: boolean }>(`${API_BASE_URL}/sections/section-items/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Section slice
const sectionSlice = createSlice({
  name: 'sections',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    clearSelectedSection: (state) => {
      state.selectedSection = null;
    },
    clearSelectedSectionItem: (state) => {
      state.selectedSectionItem = null;
    }
  },
  extraReducers: (builder) => {
    // ============= SECTION REDUCERS =============

    // Fetch all sections
    builder
      .addCase(fetchSections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSections.fulfilled, (state, action: PayloadAction<ParsedSection[]>) => {
        state.loading = false;
        state.sections = action.payload;
        state.count = action.payload.length;
        state.success = true;
      })
      .addCase(fetchSections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch sections';
      })

    // Fetch single section
    builder
      .addCase(fetchSectionById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSectionById.fulfilled, (state, action: PayloadAction<ParsedSection>) => {
        state.loading = false;
        state.selectedSection = action.payload;
      })
      .addCase(fetchSectionById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch section';
      })

    // Create section
    builder
      .addCase(createSection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSection.fulfilled, (state, action: PayloadAction<ParsedSection>) => {
        state.loading = false;
        state.sections.push(action.payload);
        state.count = state.sections.length;
        state.success = true;
        state.message = 'Section created successfully';
      })
      .addCase(createSection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create section';
      })

    // Update section
    builder
      .addCase(updateSection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSection.fulfilled, (state, action: PayloadAction<ParsedSection>) => {
        state.loading = false;
        const index = state.sections.findIndex(s => s.id === action.payload.id);
        if (index !== -1) {
          state.sections[index] = action.payload;
        }
        if (state.selectedSection?.id === action.payload.id) {
          state.selectedSection = action.payload;
        }
        state.success = true;
        state.message = 'Section updated successfully';
      })
      .addCase(updateSection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update section';
      })

    // Update section status
    builder
      .addCase(updateSectionStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSectionStatus.fulfilled, (state, action: PayloadAction<ParsedSection>) => {
        state.loading = false;
        const index = state.sections.findIndex(s => s.id === action.payload.id);
        if (index !== -1) {
          state.sections[index] = action.payload;
        }
        if (state.selectedSection?.id === action.payload.id) {
          state.selectedSection = action.payload;
        }
        state.success = true;
        state.message = 'Section status updated successfully';
      })
      .addCase(updateSectionStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update section status';
      })

    // Delete section
    builder
      .addCase(deleteSection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSection.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.sections = state.sections.filter(s => s.id !== action.payload);
        state.count = state.sections.length;
        if (state.selectedSection?.id === action.payload) {
          state.selectedSection = null;
        }
        state.success = true;
        state.message = 'Section deleted successfully';
      })
      .addCase(deleteSection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete section';
      })

    // ============= SECTION ITEMS REDUCERS =============

    // Fetch section items
    builder
      .addCase(fetchSectionItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSectionItems.fulfilled, (state, action: PayloadAction<ParsedSectionItem[]>) => {
        state.loading = false;
        if (state.selectedSection) {
          state.selectedSection.sectionitems = action.payload;
        }
      })
      .addCase(fetchSectionItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch section items';
      })

    // Create section item
    builder
      .addCase(createSectionItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSectionItem.fulfilled, (state, action: PayloadAction<ParsedSectionItem>) => {
        state.loading = false;
        if (state.selectedSection) {
          if (!state.selectedSection.sectionitems) {
            state.selectedSection.sectionitems = [];
          }
          state.selectedSection.sectionitems.push(action.payload);
        }
        // Also update in sections list
        const sectionIndex = state.sections.findIndex(s => s.id === action.payload.section_id);
        if (sectionIndex !== -1) {
          if (!state.sections[sectionIndex].sectionitems) {
            state.sections[sectionIndex].sectionitems = [];
          }
          state.sections[sectionIndex].sectionitems.push(action.payload);
        }
        state.success = true;
        state.message = 'Section item created successfully';
      })
      .addCase(createSectionItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create section item';
      })

    // Update section item
    builder
      .addCase(updateSectionItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSectionItem.fulfilled, (state, action: PayloadAction<ParsedSectionItem>) => {
        state.loading = false;

        // Update in selected section
        if (state.selectedSection && state.selectedSection.sectionitems) {
          const index = state.selectedSection.sectionitems.findIndex(i => i.id === action.payload.id);
          if (index !== -1) {
            state.selectedSection.sectionitems[index] = action.payload;
          }
        }

        // Update in sections list
        const sectionIndex = state.sections.findIndex(s => s.id === action.payload.section_id);
        if (sectionIndex !== -1 && state.sections[sectionIndex].sectionitems) {
          const itemIndex = state.sections[sectionIndex].sectionitems.findIndex(i => i.id === action.payload.id);
          if (itemIndex !== -1) {
            state.sections[sectionIndex].sectionitems[itemIndex] = action.payload;
          }
        }

        if (state.selectedSectionItem?.id === action.payload.id) {
          state.selectedSectionItem = action.payload;
        }

        state.success = true;
        state.message = 'Section item updated successfully';
      })
      .addCase(updateSectionItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update section item';
      })

    // Delete section item
    builder
      .addCase(deleteSectionItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSectionItem.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;

        // Remove from selected section
        if (state.selectedSection && state.selectedSection.sectionitems) {
          state.selectedSection.sectionitems = state.selectedSection.sectionitems.filter(i => i.id !== action.payload);
        }

        // Remove from sections list
        state.sections.forEach(section => {
          if (section.sectionitems) {
            section.sectionitems = section.sectionitems.filter(i => i.id !== action.payload);
          }
        });

        if (state.selectedSectionItem?.id === action.payload) {
          state.selectedSectionItem = null;
        }

        state.success = true;
        state.message = 'Section item deleted successfully';
      })
      .addCase(deleteSectionItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete section item';
      });
  },
});

// Export actions
export const {
  clearError,
  clearMessage,
  clearSelectedSection,
  clearSelectedSectionItem
} = sectionSlice.actions;

// Export reducer
export default sectionSlice.reducer;
