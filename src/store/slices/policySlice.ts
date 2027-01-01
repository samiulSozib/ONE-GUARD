// store/slices/policySlice.ts

import {
  ApiError,
  CategoriesResponse,
  Category,
  PoliciesByCategoryResponse,
  PoliciesResponse,
  PoliciesState,
  Policy,
  CreatePolicyPayload,
  UpdatePolicyPayload
} from '@/app/types/policy.type';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';

// Initial state
const initialState: PoliciesState = {
  policies: [],
  selectedPolicy: null,
  categories: [],
  selectedCategory: null,
  policiesByCategory: null,
  loading: false,
  error: null,
  success: false,
  message: null,
  count: 0,
  categoryCount: 0
};

// API Base URL

// Type for single response
interface SinglePolicyResponse {
  success: boolean;
  data: Policy;
}

interface SingleCategoryResponse {
  success: boolean;
  data: Category;
}

// Helper function to handle axios errors
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'An unexpected error occurred';
};

// ============================================
// CATEGORY ASYNC THUNKS
// ============================================

// Fetch all categories
export const fetchCategories = createAsyncThunk<
  CategoriesResponse,
  { isActive?: boolean; search?: string } | void,
  { rejectValue: string }
>(
  'policies/fetchCategories',
  async (params, { rejectWithValue }) => {
    try {
      let url = `${API_BASE_URL}/policies/categories`;

      if (params) {
        const queryParams = new URLSearchParams();
        if (params.isActive !== undefined) {
          queryParams.append('isActive', String(params.isActive));
        }
        if (params.search) {
          queryParams.append('search', params.search);
        }
        if (queryParams.toString()) {
          url += `?${queryParams.toString()}`;
        }
      }

      const response = await cmsApi.get<CategoriesResponse>(url);
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Fetch category by slug
export const fetchCategoryBySlug = createAsyncThunk<
  Category,
  string,
  { rejectValue: string }
>(
  'policies/fetchCategoryBySlug',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SingleCategoryResponse>(
        `${API_BASE_URL}/policies/categories/slug/${slug}`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Fetch category by ID
export const fetchCategoryById = createAsyncThunk<
  Category,
  number,
  { rejectValue: string }
>(
  'policies/fetchCategoryById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SingleCategoryResponse>(
        `${API_BASE_URL}/policies/categories/${id}`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Create category
export const createCategory = createAsyncThunk<
  Category,
  { name: string; isActive?: boolean },
  { rejectValue: string }
>(
  'policies/createCategory',
  async (categoryData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<SingleCategoryResponse>(
        `${API_BASE_URL}/policies/categories`,
        categoryData
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Update category
export const updateCategory = createAsyncThunk<
  Category,
  { id: number; name?: string; isActive?: boolean },
  { rejectValue: string }
>(
  'policies/updateCategory',
  async ({ id, ...data }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SingleCategoryResponse>(
        `${API_BASE_URL}/policies/categories/${id}`,
        data
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Delete category
export const deleteCategory = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'policies/deleteCategory',
  async (id, { rejectWithValue }) => {
    try {
      await cmsApi.delete(`${API_BASE_URL}/policies/categories/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Toggle category status
export const toggleCategoryStatus = createAsyncThunk<
  Category,
  number,
  { rejectValue: string }
>(
  'policies/toggleCategoryStatus',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SingleCategoryResponse>(
        `${API_BASE_URL}/policies/categories/${id}/toggle`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// ============================================
// POLICY ASYNC THUNKS
// ============================================

// Fetch policies by category slug
export const fetchPoliciesByCategory = createAsyncThunk<
  PoliciesByCategoryResponse,
  { slug: string; isActive?: boolean; search?: string },
  { rejectValue: string }
>(
  'policies/fetchPoliciesByCategory',
  async ({ slug, isActive, search }, { rejectWithValue }) => {
    try {
      let url = `${API_BASE_URL}/policies/${slug}`;
      const queryParams = new URLSearchParams();
      if (isActive !== undefined) {
        queryParams.append('isActive', String(isActive));
      }
      if (search) {
        queryParams.append('search', search);
      }
      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`;
      }

      const response = await cmsApi.get<PoliciesByCategoryResponse>(url);
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Fetch all Policies
export const fetchPolicies = createAsyncThunk<
  PoliciesResponse,
  { isActive?: boolean; search?: string; category_id?: number } | void,
  { rejectValue: string }
>(
  'policies/fetchPolicies',
  async (params, { rejectWithValue }) => {
    try {
      let url = `${API_BASE_URL}/policies`;

      if (params) {
        const queryParams = new URLSearchParams();
        if (params.isActive !== undefined) {
          queryParams.append('isActive', String(params.isActive));
        }
        if (params.search) {
          queryParams.append('search', params.search);
        }
        if (params.category_id) {
          queryParams.append('category_id', String(params.category_id));
        }
        if (queryParams.toString()) {
          url += `?${queryParams.toString()}`;
        }
      }

      const response = await cmsApi.get<PoliciesResponse>(url);
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Fetch active Policies only
export const fetchActivePolicies = createAsyncThunk<
  PoliciesResponse,
  void,
  { rejectValue: string }
>(
  'policies/fetchActivePolicies',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<PoliciesResponse>(`${API_BASE_URL}/policies/active`);
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Fetch a single Policy by ID
export const fetchPolicyById = createAsyncThunk<
  Policy,
  number,
  { rejectValue: string }
>(
  'policies/fetchPolicyById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<SinglePolicyResponse>(
        `${API_BASE_URL}/policies/${id}`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Create a Policy
export const createPolicy = createAsyncThunk<
  Policy,
  CreatePolicyPayload,
  { rejectValue: string }
>(
  'policies/createPolicy',
  async (policyData, { rejectWithValue }) => {
    try {
      const response = await cmsApi.post<SinglePolicyResponse>(
        `${API_BASE_URL}/policies`,
        policyData
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Update a Policy
export const updatePolicy = createAsyncThunk<
  Policy,
  UpdatePolicyPayload,
  { rejectValue: string }
>(
  'policies/updatePolicy',
  async ({ id, ...data }, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SinglePolicyResponse>(
        `${API_BASE_URL}/policies/${id}`,
        data
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Toggle Policy status (active/inactive)
export const togglePolicyStatus = createAsyncThunk<
  Policy,
  number,
  { rejectValue: string }
>(
  'policies/togglePolicyStatus',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.put<SinglePolicyResponse>(
        `${API_BASE_URL}/policies/${id}/toggle`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Activate a Policy
export const activatePolicy = createAsyncThunk<
  Policy,
  number,
  { rejectValue: string }
>(
  'policies/activatePolicy',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.patch<SinglePolicyResponse>(
        `${API_BASE_URL}/policies/${id}/activate`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Deactivate a Policy
export const deactivatePolicy = createAsyncThunk<
  Policy,
  number,
  { rejectValue: string }
>(
  'policies/deactivatePolicy',
  async (id, { rejectWithValue }) => {
    try {
      const response = await cmsApi.patch<SinglePolicyResponse>(
        `${API_BASE_URL}/policies/${id}/deactivate`
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Delete a Policy
export const deletePolicy = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  'policies/deletePolicy',
  async (id, { rejectWithValue }) => {
    try {
      await cmsApi.delete<{ success: boolean }>(`${API_BASE_URL}/policies/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Policy slice
const policySlice = createSlice({
  name: 'policies',
  initialState,
  reducers: {
    clearSelectedPolicy: (state) => {
      state.selectedPolicy = null;
    },
    clearSelectedCategory: (state) => {
      state.selectedCategory = null;
    },
    clearPoliciesByCategory: (state) => {
      state.policiesByCategory = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    setPolicies: (state, action: PayloadAction<Policy[]>) => {
      state.policies = action.payload;
      state.count = action.payload.length;
    },
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
      state.categoryCount = action.payload.length;
    },
    addPolicy: (state, action: PayloadAction<Policy>) => {
      state.policies.unshift(action.payload);
      state.count = state.policies.length;
    },
    addCategory: (state, action: PayloadAction<Category>) => {
      state.categories.unshift(action.payload);
      state.categoryCount = state.categories.length;
    },
    updatePolicyInState: (state, action: PayloadAction<Policy>) => {
      const index = state.policies.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.policies[index] = action.payload;
      }
      if (state.selectedPolicy?.id === action.payload.id) {
        state.selectedPolicy = action.payload;
      }
    },
    updateCategoryInState: (state, action: PayloadAction<Category>) => {
      const index = state.categories.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.categories[index] = action.payload;
      }
      if (state.selectedCategory?.id === action.payload.id) {
        state.selectedCategory = action.payload;
      }
    },
    removePolicyFromState: (state, action: PayloadAction<number>) => {
      state.policies = state.policies.filter(p => p.id !== action.payload);
      state.count = state.policies.length;
      if (state.selectedPolicy?.id === action.payload) {
        state.selectedPolicy = null;
      }
    },
    removeCategoryFromState: (state, action: PayloadAction<number>) => {
      state.categories = state.categories.filter(c => c.id !== action.payload);
      state.categoryCount = state.categories.length;
      if (state.selectedCategory?.id === action.payload) {
        state.selectedCategory = null;
      }
    },
    togglePolicyStatusInState: (state, action: PayloadAction<number>) => {
      const policy = state.policies.find(p => p.id === action.payload);
      if (policy) {
        policy.isActive = !policy.isActive;
      }
      if (state.selectedPolicy?.id === action.payload) {
        state.selectedPolicy.isActive = !state.selectedPolicy.isActive;
      }
    },
    toggleCategoryStatusInState: (state, action: PayloadAction<number>) => {
      const category = state.categories.find(c => c.id === action.payload);
      if (category) {
        category.isActive = !category.isActive;
      }
      if (state.selectedCategory?.id === action.payload) {
        state.selectedCategory.isActive = !state.selectedCategory.isActive;
      }
    }
  },
  extraReducers: (builder) => {
    // ============================================
    // CATEGORY EXTRA REDUCERS
    // ============================================

    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action: PayloadAction<CategoriesResponse>) => {
        state.loading = false;
        state.categories = action.payload.data;
        state.categoryCount = action.payload.count;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch categories';
      })

    builder
      .addCase(fetchCategoryBySlug.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoryBySlug.fulfilled, (state, action: PayloadAction<Category>) => {
        state.loading = false;
        state.selectedCategory = action.payload;
      })
      .addCase(fetchCategoryBySlug.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch category';
      })

    builder
      .addCase(fetchCategoryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoryById.fulfilled, (state, action: PayloadAction<Category>) => {
        state.loading = false;
        state.selectedCategory = action.payload;
      })
      .addCase(fetchCategoryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch category';
      })

    builder
      .addCase(createCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action: PayloadAction<Category>) => {
        state.loading = false;
        state.categories.unshift(action.payload);
        state.categoryCount = state.categories.length;
        state.success = true;
        state.message = 'Category created successfully';
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create category';
      })

    builder
      .addCase(updateCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCategory.fulfilled, (state, action: PayloadAction<Category>) => {
        state.loading = false;
        const index = state.categories.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.categories[index] = action.payload;
        }
        if (state.selectedCategory?.id === action.payload.id) {
          state.selectedCategory = action.payload;
        }
        state.success = true;
        state.message = 'Category updated successfully';
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update category';
      })

    builder
      .addCase(deleteCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCategory.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.categories = state.categories.filter(c => c.id !== action.payload);
        state.categoryCount = state.categories.length;
        if (state.selectedCategory?.id === action.payload) {
          state.selectedCategory = null;
        }
        state.success = true;
        state.message = 'Category deleted successfully';
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete category';
      })

    builder
      .addCase(toggleCategoryStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleCategoryStatus.fulfilled, (state, action: PayloadAction<Category>) => {
        state.loading = false;
        const index = state.categories.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.categories[index] = action.payload;
        }
        if (state.selectedCategory?.id === action.payload.id) {
          state.selectedCategory = action.payload;
        }
        state.success = true;
        state.message = `Category ${action.payload.isActive ? 'activated' : 'deactivated'} successfully`;
      })
      .addCase(toggleCategoryStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to toggle category status';
      })

    // ============================================
    // POLICY EXTRA REDUCERS
    // ============================================

    builder
      .addCase(fetchPoliciesByCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPoliciesByCategory.fulfilled, (state, action: PayloadAction<PoliciesByCategoryResponse>) => {
        state.loading = false;
        state.policiesByCategory = action.payload.data;
        state.policies = action.payload.data.policies;
        state.count = action.payload.data.policies.length;
        state.selectedCategory = action.payload.data.category;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(fetchPoliciesByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch policies by category';
      })

    builder
      .addCase(fetchPolicies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPolicies.fulfilled, (state, action: PayloadAction<PoliciesResponse>) => {
        state.loading = false;
        state.policies = action.payload.data;
        state.count = action.payload.count;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(fetchPolicies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch policies';
      })

    builder
      .addCase(fetchActivePolicies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivePolicies.fulfilled, (state, action: PayloadAction<PoliciesResponse>) => {
        state.loading = false;
        state.policies = action.payload.data;
        state.count = action.payload.count;
        state.success = action.payload.success;
        state.message = action.payload.message;
      })
      .addCase(fetchActivePolicies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch active policies';
      })

    builder
      .addCase(fetchPolicyById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPolicyById.fulfilled, (state, action: PayloadAction<Policy>) => {
        state.loading = false;
        state.selectedPolicy = action.payload;
      })
      .addCase(fetchPolicyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch policy';
      })

    builder
      .addCase(createPolicy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPolicy.fulfilled, (state, action: PayloadAction<Policy>) => {
        state.loading = false;
        state.policies.unshift(action.payload);
        state.count = state.policies.length;
        state.success = true;
        state.message = 'Policy created successfully';
      })
      .addCase(createPolicy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to create policy';
      })

    builder
      .addCase(updatePolicy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePolicy.fulfilled, (state, action: PayloadAction<Policy>) => {
        state.loading = false;
        const index = state.policies.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.policies[index] = action.payload;
        }
        if (state.selectedPolicy?.id === action.payload.id) {
          state.selectedPolicy = action.payload;
        }
        state.success = true;
        state.message = 'Policy updated successfully';
      })
      .addCase(updatePolicy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to update policy';
      })

    builder
      .addCase(togglePolicyStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(togglePolicyStatus.fulfilled, (state, action: PayloadAction<Policy>) => {
        state.loading = false;
        const index = state.policies.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.policies[index] = action.payload;
        }
        if (state.selectedPolicy?.id === action.payload.id) {
          state.selectedPolicy = action.payload;
        }
        state.success = true;
        state.message = `Policy ${action.payload.isActive ? 'activated' : 'deactivated'} successfully`;
      })
      .addCase(togglePolicyStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to toggle policy status';
      })

    builder
      .addCase(activatePolicy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(activatePolicy.fulfilled, (state, action: PayloadAction<Policy>) => {
        state.loading = false;
        const index = state.policies.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.policies[index] = action.payload;
        }
        if (state.selectedPolicy?.id === action.payload.id) {
          state.selectedPolicy = action.payload;
        }
        state.success = true;
        state.message = 'Policy activated successfully';
      })
      .addCase(activatePolicy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to activate policy';
      })

    builder
      .addCase(deactivatePolicy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deactivatePolicy.fulfilled, (state, action: PayloadAction<Policy>) => {
        state.loading = false;
        const index = state.policies.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.policies[index] = action.payload;
        }
        if (state.selectedPolicy?.id === action.payload.id) {
          state.selectedPolicy = action.payload;
        }
        state.success = true;
        state.message = 'Policy deactivated successfully';
      })
      .addCase(deactivatePolicy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to deactivate policy';
      })

    builder
      .addCase(deletePolicy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePolicy.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.policies = state.policies.filter(p => p.id !== action.payload);
        state.count = state.policies.length;
        if (state.selectedPolicy?.id === action.payload) {
          state.selectedPolicy = null;
        }
        state.success = true;
        state.message = 'Policy deleted successfully';
      })
      .addCase(deletePolicy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to delete policy';
      });
  },
});

// Export actions
export const {
  clearSelectedPolicy,
  clearSelectedCategory,
  clearPoliciesByCategory,
  clearError,
  clearMessage,
  setPolicies,
  setCategories,
  addPolicy,
  addCategory,
  updatePolicyInState,
  updateCategoryInState,
  removePolicyFromState,
  removeCategoryFromState,
  togglePolicyStatusInState,
  toggleCategoryStatusInState
} = policySlice.actions;

// Export reducer
export default policySlice.reducer;
