// // store/slices/employmentSlice.ts

// import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
// import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from "@/lib/cms-api";
// import { AxiosError } from "axios";

// export interface EmploymentItem {
//   id: number;
//   title?: string;
//   description?: string;
//   image?: string;
//   icon?: string;
//   label?: string;
//   value?: string;
//   link?: string;
// }

// export interface EmploymentContent {
//   id?: number;
//   title?:string,
//   banner_image?:string,
//   rotating_words: string[];
//   career_categories: EmploymentItem[];
//   benefits: EmploymentItem[];
//   stats: EmploymentItem[];
//   days_of_week: EmploymentItem[];
//   security_skills_options: EmploymentItem[];
//   physical_capabilities_options: EmploymentItem[];
//   professional_traits_options: EmploymentItem[];
//   certification_options: EmploymentItem[];
//   education_levels: EmploymentItem[];
//   shift_preferences: EmploymentItem[];
//   availability_options: EmploymentItem[];
//   years_experience_options: EmploymentItem[];
// }

// interface ApiError {
//   message: string;
// }

// interface EmploymentApiResponse {
//   success: boolean;
//   message?: string;
//   data: any;
// }

// interface AddUpdateResponse {
//   success: boolean;
//   message: string;
//   data: EmploymentItem;
// }

// interface DeleteResponse {
//   success: boolean;
//   message: string;
// }

// interface DeletePayload {
//   section: keyof EmploymentContent;
//   itemId: number;
// }

// interface DeleteThunkResponse extends DeleteResponse {
//   deletedItem: DeletePayload;
// }

// interface EmploymentState {
//   content: EmploymentContent | null;
//   loading: boolean;
//   error: string | null;
//   success: boolean;
//   message: string | null;
// }

// const initialState: EmploymentState = {
//   content: null,
//   loading: false,
//   error: null,
//   success: false,
//   message: null,
// };

// // 

// const handleAxiosError = (error: unknown): string => {
//   const axiosError = error as AxiosError<ApiError>;
//   return axiosError.response?.data?.message || "An unexpected error occurred";
// };

// // CRITICAL: Parse JSON strings to arrays
// const parseField = (value: any): any => {
//   if (!value) return [];
//   if (Array.isArray(value)) return value;
//   if (typeof value === 'string') {
//     try {
//       const parsed = JSON.parse(value);
//       return Array.isArray(parsed) ? parsed : [];
//     } catch (e) {
//       console.error('Failed to parse field:', value, e);
//       return [];
//     }
//   }
//   return [];
// };

// // Extract data from Sequelize model and parse all fields
// const transformResponse = (rawData: any): EmploymentContent => {
//   // Extract dataValues if present (Sequelize model)
//   let data = rawData;
//   if (rawData?.dataValues) {
//     data = rawData.dataValues;
//   }
  
//   //console.log('Transforming data:', data); // Debug log
  
//   return {
//     id: data.id,
//     title:data.title,
//     banner_image:data.banner_image,
//     rotating_words: parseField(data.rotating_words),
//     career_categories: parseField(data.career_categories),
//     benefits: parseField(data.benefits),
//     stats: parseField(data.stats),
//     days_of_week: parseField(data.days_of_week),
//     security_skills_options: parseField(data.security_skills_options),
//     physical_capabilities_options: parseField(data.physical_capabilities_options),
//     professional_traits_options: parseField(data.professional_traits_options),
//     certification_options: parseField(data.certification_options),
//     education_levels: parseField(data.education_levels),
//     shift_preferences: parseField(data.shift_preferences),
//     availability_options: parseField(data.availability_options),
//     years_experience_options: parseField(data.years_experience_options),
//   };
// };

// export const fetchEmploymentContent = createAsyncThunk<
//   EmploymentContent,
//   void,
//   { rejectValue: string }
// >(
//   "employment/fetchEmploymentContent",
//   async (_, { rejectWithValue }) => {
//     try {
//       const response = await cmsApi.get<EmploymentApiResponse>(`${API_BASE_URL}/employment`);
//       const transformed = transformResponse(response.data.data);
//       console.log('Transformed content:', transformed); // Debug log
//       return transformed;
//     } catch (error) {
//       return rejectWithValue(handleAxiosError(error));
//     }
//   }
// );

// export const addEmploymentItem = createAsyncThunk<
//   AddUpdateResponse,
//   FormData,
//   { rejectValue: string }
// >(
//   "employment/addEmploymentItem",
//   async (formData, { rejectWithValue }) => {
//     try {
//       const response = await cmsApi.post<AddUpdateResponse>(
//         `${API_BASE_URL}/employment/add-item`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//         }
//       );
//       return response.data;
//     } catch (error) {
//       return rejectWithValue(handleAxiosError(error));
//     }
//   }
// );

// export const updateEmploymentItem = createAsyncThunk<
//   AddUpdateResponse,
//   FormData,
//   { rejectValue: string }
// >(
//   "employment/updateEmploymentItem",
//   async (formData, { rejectWithValue }) => {
//     try {
//       const response = await cmsApi.put<AddUpdateResponse>(
//         `${API_BASE_URL}/employment/update-item`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//         }
//       );
//       return response.data;
//     } catch (error) {
//       return rejectWithValue(handleAxiosError(error));
//     }
//   }
// );

// export const deleteEmploymentItem = createAsyncThunk<
//   DeleteThunkResponse,
//   DeletePayload,
//   { rejectValue: string }
// >(
//   "employment/deleteEmploymentItem",
//   async (data, { rejectWithValue }) => {
//     try {
//       const response = await cmsApi.delete<DeleteResponse>(
//         `${API_BASE_URL}/employment/delete-item`,
//         {
//           data,
//         }
//       );
//       return {
//         ...response.data,
//         deletedItem: data,
//       };
//     } catch (error) {
//       return rejectWithValue(handleAxiosError(error));
//     }
//   }
// );

// const employmentSlice = createSlice({
//   name: "employment",
//   initialState,
//   reducers: {
//     clearEmploymentError: (state) => {
//       state.error = null;
//     },
//     clearEmploymentMessage: (state) => {
//       state.message = null;
//       state.success = false;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchEmploymentContent.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchEmploymentContent.fulfilled, (state, action: PayloadAction<EmploymentContent>) => {
//         state.loading = false;
//         state.content = action.payload;
//       })
//       .addCase(fetchEmploymentContent.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload || "Failed to fetch employment content";
//       })
//       .addCase(addEmploymentItem.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(addEmploymentItem.fulfilled, (state, action) => {
//         state.loading = false;
//         state.success = true;
//         state.message = action.payload.message;
//         // Refresh content to get updated data
//         setTimeout(() => {
//           // You might want to refetch here or update the state directly
//         }, 500);
//       })
//       .addCase(addEmploymentItem.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload || "Failed to add item";
//       })
//       .addCase(updateEmploymentItem.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(updateEmploymentItem.fulfilled, (state, action) => {
//         state.loading = false;
//         state.success = true;
//         state.message = action.payload.message;
//       })
//       .addCase(updateEmploymentItem.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload || "Failed to update item";
//       })
//       .addCase(deleteEmploymentItem.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(deleteEmploymentItem.fulfilled, (state, action) => {
//         state.loading = false;
//         state.success = true;
//         state.message = action.payload.message;
//       })
//       .addCase(deleteEmploymentItem.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload || "Failed to delete item";
//       });
//   },
// });

// export const { clearEmploymentError, clearEmploymentMessage } = employmentSlice.actions;
// export default employmentSlice.reducer;

// store/slices/employmentSlice.ts

import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from "@/lib/cms-api";
import { AxiosError } from "axios";

export interface EmploymentItem {
  id?: number;
  title?: string;
  description?: string;
  image?: string;
  icon?: string;
  label?: string;
  value?: string;
  link?: string;
}

export interface EmploymentContent {
  id?: number;
  title: string;
  banner_image: string;
  rotating_words: string[];
  career_categories: EmploymentItem[];
  benefits: EmploymentItem[];
  stats: EmploymentItem[];
  days_of_week: EmploymentItem[];
  security_skills_options: EmploymentItem[];
  physical_capabilities_options: EmploymentItem[];
  professional_traits_options: EmploymentItem[];
  certification_options: EmploymentItem[];
  education_levels: EmploymentItem[];
  shift_preferences: EmploymentItem[];
  availability_options: EmploymentItem[];
  years_experience_options: EmploymentItem[];
}

interface ApiError {
  message: string;
}

interface EmploymentApiResponse {
  success: boolean;
  message?: string;
  data: any;
}

interface AddUpdateResponse {
  success: boolean;
  message: string;
  data: EmploymentItem;
}

interface DeleteResponse {
  success: boolean;
  message: string;
}

interface DeletePayload {
  section: keyof EmploymentContent;
  itemId: number;
}

interface DeleteThunkResponse extends DeleteResponse {
  deletedItem: DeletePayload;
}

interface UpdatePageHeaderResponse {
  success: boolean;
  message: string;
  data: {
    title: string;
    banner_image: string;
  };
}

interface EmploymentState {
  content: EmploymentContent | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
}

const initialState: EmploymentState = {
  content: null,
  loading: false,
  error: null,
  success: false,
  message: null,
};


const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || "An unexpected error occurred";
};

// CRITICAL: Parse JSON strings to arrays
const parseField = (value: any): any => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      let parsed = JSON.parse(value);
      // Handle double-encoded JSON
      while (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
      }
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Failed to parse field:', value, e);
      return [];
    }
  }
  return [];
};

// Extract data from Sequelize model and parse all fields
const transformResponse = (rawData: any): EmploymentContent => {
  // Extract dataValues if present (Sequelize model)
  let data = rawData;
  if (rawData?.dataValues) {
    data = rawData.dataValues;
  }
  
  console.log('Transforming data:', data); // Debug log
  
  return {
    id: data.id,
    title: data.title || "",
    banner_image: data.banner_image || "",
    rotating_words: parseField(data.rotating_words),
    career_categories: parseField(data.career_categories),
    benefits: parseField(data.benefits),
    stats: parseField(data.stats),
    days_of_week: parseField(data.days_of_week),
    security_skills_options: parseField(data.security_skills_options),
    physical_capabilities_options: parseField(data.physical_capabilities_options),
    professional_traits_options: parseField(data.professional_traits_options),
    certification_options: parseField(data.certification_options),
    education_levels: parseField(data.education_levels),
    shift_preferences: parseField(data.shift_preferences),
    availability_options: parseField(data.availability_options),
    years_experience_options: parseField(data.years_experience_options),
  };
};

// Fetch all employment content
export const fetchEmploymentContent = createAsyncThunk<
  EmploymentContent,
  void,
  { rejectValue: string }
>(
  "employment/fetchEmploymentContent",
  async (_, { rejectWithValue }) => {
    try {
      const response = await cmsApi.get<EmploymentApiResponse>(`${API_BASE_URL}/employment`);
      const transformed = transformResponse(response.data.data);
      console.log('Transformed content:', transformed);
      return transformed;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Update page header (title and banner image together)
export const updatePageHeader = createAsyncThunk<
  UpdatePageHeaderResponse,
  FormData,
  { rejectValue: string }
>(
  "employment/updatePageHeader",
  async (formData, { rejectWithValue, dispatch }) => {
    try {
      const response = await cmsApi.put<UpdatePageHeaderResponse>(
        `${API_BASE_URL}/employment/page-header`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      // After successful update, refresh the content to get latest data
      if (response.data.success) {
        await dispatch(fetchEmploymentContent());
      }
      
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Add item to any section
export const addEmploymentItem = createAsyncThunk<
  AddUpdateResponse,
  FormData,
  { rejectValue: string }
>(
  "employment/addEmploymentItem",
  async (formData, { rejectWithValue, dispatch }) => {
    try {
      const response = await cmsApi.post<AddUpdateResponse>(
        `${API_BASE_URL}/employment/add-item`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      // After successful addition, refresh the content
      if (response.data.success) {
        await dispatch(fetchEmploymentContent());
      }
      
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Update item in any section
export const updateEmploymentItem = createAsyncThunk<
  AddUpdateResponse,
  FormData,
  { rejectValue: string }
>(
  "employment/updateEmploymentItem",
  async (formData, { rejectWithValue, dispatch }) => {
    try {
      const response = await cmsApi.put<AddUpdateResponse>(
        `${API_BASE_URL}/employment/update-item`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      // After successful update, refresh the content
      if (response.data.success) {
        await dispatch(fetchEmploymentContent());
      }
      
      return response.data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);

// Delete item from any section
export const deleteEmploymentItem = createAsyncThunk<
  DeleteThunkResponse,
  DeletePayload,
  { rejectValue: string }
>(
  "employment/deleteEmploymentItem",
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const response = await cmsApi.delete<DeleteResponse>(
        `${API_BASE_URL}/employment/delete-item`,
        {
          data,
        }
      );
      
      // After successful deletion, refresh the content
      if (response.data.success) {
        await dispatch(fetchEmploymentContent());
      }
      
      return {
        ...response.data,
        deletedItem: data,
      };
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  }
);



const employmentSlice = createSlice({
  name: "employment",
  initialState,
  reducers: {
    clearEmploymentError: (state) => {
      state.error = null;
    },
    clearEmploymentMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    updateLocalEmploymentContent: (state, action: PayloadAction<Partial<EmploymentContent>>) => {
      if (state.content) {
        state.content = {
          ...state.content,
          ...action.payload,
        };
      }
    },
    updateLocalPageHeader: (state, action: PayloadAction<{ title?: string; banner_image?: string }>) => {
      if (state.content) {
        if (action.payload.title !== undefined) {
          state.content.title = action.payload.title;
        }
        if (action.payload.banner_image !== undefined) {
          state.content.banner_image = action.payload.banner_image;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Content
      .addCase(fetchEmploymentContent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmploymentContent.fulfilled, (state, action: PayloadAction<EmploymentContent>) => {
        state.loading = false;
        state.content = action.payload;
      })
      .addCase(fetchEmploymentContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch employment content";
      })
      
      // Update Page Header
      .addCase(updatePageHeader.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePageHeader.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.message = action.payload.message;
        // Content is already refreshed in the thunk, but we can also update optimistically
        if (state.content) {
          state.content.title = action.payload.data.title;
          state.content.banner_image = action.payload.data.banner_image;
        }
      })
      .addCase(updatePageHeader.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update page header";
      })
      
      // Add Item
      .addCase(addEmploymentItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addEmploymentItem.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.message = action.payload.message;
      })
      .addCase(addEmploymentItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to add item";
      })
      
      // Update Item
      .addCase(updateEmploymentItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEmploymentItem.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.message = action.payload.message;
      })
      .addCase(updateEmploymentItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update item";
      })
      
      // Delete Item
      .addCase(deleteEmploymentItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmploymentItem.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.message = action.payload.message;
      })
      .addCase(deleteEmploymentItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete item";
      })
      
  },
});

export const { 
  clearEmploymentError, 
  clearEmploymentMessage, 
  updateLocalEmploymentContent,
  updateLocalPageHeader 
} = employmentSlice.actions;
export default employmentSlice.reducer;