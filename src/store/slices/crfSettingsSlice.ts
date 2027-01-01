// store/slices/crfSettingsSlice.ts

import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import cmsApi, { CMS_API_BASE_URL as API_BASE_URL } from '@/lib/cms-api';
import { AxiosError } from 'axios';

// ================= TYPES =================
export interface CrfSettingsItem {
  id?: number | string;
  key?: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
}

export interface CrfSettings {
  id: number;
  title: string;
  banner_image: string | null;
  crf_file: string | null;
  client_info_labels: CrfSettingsItem[];
  facility_info: CrfSettingsItem[];
  facility_types: string[];
  security_concerns: CrfSettingsItem[];
  requested_services: CrfSettingsItem[];
  staffing_requirements: CrfSettingsItem[];
  gender_options: string[];
  schedule_coverage: CrfSettingsItem[];
  days_of_week: CrfSettingsItem[];
  shift_options: CrfSettingsItem[];
  duration_options: CrfSettingsItem[];
  access_site_details: CrfSettingsItem[];
  equipment_options: CrfSettingsItem[];
  payment_preferences: CrfSettingsItem[];
  payment_methods: CrfSettingsItem[];
  billing_frequencies: CrfSettingsItem[];
  additional_notes: {
    label: string;
    placeholder: string;
  };
  client_confirmation: {
    labels: CrfSettingsItem[];
    signature_label: string;
    confirmation_text: string;
  };
  footer_text: string;
  submit_button_text: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiError {
  message: string;
}

interface CrfSettingsState {
  data: CrfSettings | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
}

// ================= STATE =================
const initialState: CrfSettingsState = {
  data: null,
  loading: false,
  error: null,
  success: false,
  message: null,
};

// ================= API BASE =================

// ================= ERROR HANDLER =================
const handleAxiosError = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.message || 'Something went wrong';
};

// ================= PARSE HELPER =================
const parseField = (value: any): any => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'object') return value;
  if (typeof value === 'string') {
    try {
      let parsed = JSON.parse(value);
      while (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
      }
      return parsed;
    } catch (e) {
      console.error('Failed to parse field:', value, e);
      return [];
    }
  }
  return [];
};

// ================= TRANSFORM RESPONSE =================
const transformResponse = (rawData: any): CrfSettings => {
  let data = rawData;
  if (rawData?.dataValues) {
    data = rawData.dataValues;
  }

  return {
    id: data.id,
    title: data.title || "Site Security & Client Requirements",
    banner_image: data.banner_image || null,
    crf_file: data.crf_file || null,
    client_info_labels: parseField(data.client_info_labels),
    facility_info: parseField(data.facility_info),
    facility_types: parseField(data.facility_types),
    security_concerns: parseField(data.security_concerns),
    requested_services: parseField(data.requested_services),
    staffing_requirements: parseField(data.staffing_requirements),
    gender_options: parseField(data.gender_options),
    schedule_coverage: parseField(data.schedule_coverage),
    days_of_week: parseField(data.days_of_week),
    shift_options: parseField(data.shift_options),
    duration_options: parseField(data.duration_options),
    access_site_details: parseField(data.access_site_details),
    equipment_options: parseField(data.equipment_options),
    payment_preferences: parseField(data.payment_preferences),
    payment_methods: parseField(data.payment_methods),
    billing_frequencies: parseField(data.billing_frequencies),
    additional_notes: parseField(data.additional_notes) || {
      label: "Additional Notes / Special Instructions",
      placeholder: "Any other details or special requirements..."
    },
    client_confirmation: parseField(data.client_confirmation) || {
      labels: [
        { key: "client_name", label: "Client Name", placeholder: "Full name", required: true },
        { key: "date", label: "Date", placeholder: "", required: true }
      ],
      signature_label: "Signature (Draw below)",
      confirmation_text: "I confirm that the information provided above is accurate to the best of my knowledge and will be used by OneGuard Security Services Inc. to develop a customized security plan."
    },
    footer_text: data.footer_text || "OneGuard Security Services Inc. — Professional • Reliable • Committed to Your Safety",
    submit_button_text: data.submit_button_text || "Submit Security Request",
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
};

// ================= API RESPONSE TYPES =================
interface CrfApiResponse {
  success: boolean;
  message?: string;
  data: any;
}

interface AddUpdateResponse {
  success: boolean;
  message: string;
  data: any;
}

interface DeleteResponse {
  success: boolean;
  message: string;
}

interface DeletePayload {
  section: string;
  itemId: string;
}

interface DeleteThunkResponse extends DeleteResponse {
  deletedItem: DeletePayload;
}

// ================= SECTION CONFIG =================
const sectionConfig: Record<string, { type: 'string-array' | 'object-array', idField?: string }> = {
  facility_types: { type: 'string-array' },
  gender_options: { type: 'string-array' },
  security_concerns: { type: 'object-array', idField: 'id' },
  requested_services: { type: 'object-array', idField: 'id' },
  days_of_week: { type: 'object-array', idField: 'id' },
  shift_options: { type: 'object-array', idField: 'id' },
  duration_options: { type: 'object-array', idField: 'id' },
  equipment_options: { type: 'object-array', idField: 'id' },
  payment_methods: { type: 'object-array', idField: 'id' },
  billing_frequencies: { type: 'object-array', idField: 'id' },
  client_info_labels: { type: 'object-array', idField: 'key' },
  facility_info: { type: 'object-array', idField: 'key' },
  staffing_requirements: { type: 'object-array', idField: 'key' },
  schedule_coverage: { type: 'object-array', idField: 'key' },
  access_site_details: { type: 'object-array', idField: 'key' },
  payment_preferences: { type: 'object-array', idField: 'key' },
};

// ================= THUNKS =================

// GET CRF SETTINGS
export const fetchCrfSettings = createAsyncThunk<
  CrfSettings,
  void,
  { rejectValue: string }
>('crfSettings/fetchCrfSettings', async (_, { rejectWithValue }) => {
  try {
    const response = await cmsApi.get<CrfApiResponse>(`${API_BASE_URL}/crf-settings`);
    const transformed = transformResponse(response.data.data);
    return transformed;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

// UPDATE PAGE HEADER
export const updatePageHeader = createAsyncThunk<
  { title: string; banner_image: string },
  FormData,
  { rejectValue: string }
>('crfSettings/updatePageHeader', async (formData, { rejectWithValue, dispatch }) => {
  try {
    const response = await cmsApi.put<{ success: boolean; message: string; data: { title: string; banner_image: string } }>(
      `${API_BASE_URL}/crf-settings/header`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (response.data.success) {
      await dispatch(fetchCrfSettings());
    }

    return response.data.data;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

// UPDATE CRF FILE
export const updateCrfFile = createAsyncThunk<
  { crf_file: string },
  FormData,
  { rejectValue: string }
>('crfSettings/updateCrfFile', async (formData, { rejectWithValue, dispatch }) => {
  try {
    const response = await cmsApi.put<{ success: boolean; message: string; data: { crf_file: string } }>(
      `${API_BASE_URL}/crf-settings/file`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (response.data.success) {
      await dispatch(fetchCrfSettings());
    }

    return response.data.data;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

// ADD ITEM
export const addItem = createAsyncThunk<
  AddUpdateResponse,
  { section: string; item: any },
  { rejectValue: string }
>('crfSettings/addItem', async ({ section, item }, { rejectWithValue, dispatch }) => {
  try {
    const itemString = JSON.stringify(item);

    const response = await cmsApi.post<AddUpdateResponse>(
      `${API_BASE_URL}/crf-settings/item`,
      {
        section,
        item: itemString,
      }
    );

    if (response.data.success) {
      await dispatch(fetchCrfSettings());
    }

    return response.data;
  } catch (error) {
    console.error('Add item error:', error);
    return rejectWithValue(handleAxiosError(error));
  }
});

// UPDATE ITEM
export const updateItem = createAsyncThunk<
  AddUpdateResponse,
  { section: string; itemId: string; item: any },
  { rejectValue: string }
>('crfSettings/updateItem', async ({ section, itemId, item }, { rejectWithValue, dispatch }) => {
  try {
    const config = sectionConfig[section];
    const isStringArray = config?.type === 'string-array';

    let itemToSend: any;

    // Handle string arrays (facility_types, gender_options)
    if (isStringArray) {
      // For string arrays, itemId is the old value, item is the new value
      // The controller expects item to be the new string value
      if (typeof item === 'object' && item !== null) {
        itemToSend = item.value || item.label || String(item);
      } else {
        itemToSend = String(item);
      }
    } else {
      // For object arrays, clean the item
      if (typeof item === 'string') {
        itemToSend = JSON.parse(item);
      } else {
        itemToSend = { ...item };
      }

      const usesId = ['security_concerns', 'requested_services', 'days_of_week', 'shift_options', 'duration_options', 'equipment_options', 'payment_methods', 'billing_frequencies'].includes(section);
      const usesKey = ['client_info_labels', 'facility_info', 'staffing_requirements', 'schedule_coverage', 'payment_preferences', 'access_site_details'].includes(section);

      if (usesId && itemToSend.id) {
        delete itemToSend.id;
      }
      if (usesKey && itemToSend.key) {
        delete itemToSend.key;
      }
    }

    // For string arrays, wrap the value in an object with value property
    const payload = isStringArray ? { value: itemToSend } : itemToSend;

    const response = await cmsApi.put<AddUpdateResponse>(
      `${API_BASE_URL}/crf-settings/item`,
      {
        section,
        itemId,
        item: JSON.stringify(payload),
      }
    );

    if (response.data.success) {
      await dispatch(fetchCrfSettings());
    }

    return response.data;
  } catch (error) {
    console.error('Update item error:', error);
    return rejectWithValue(handleAxiosError(error));
  }
});

// DELETE ITEM
export const deleteItem = createAsyncThunk<
  DeleteThunkResponse,
  DeletePayload,
  { rejectValue: string }
>('crfSettings/deleteItem', async ({ section, itemId }, { rejectWithValue, dispatch }) => {
  try {
    const response = await cmsApi.delete<DeleteResponse>(
      `${API_BASE_URL}/crf-settings/item`,
      {
        data: { section, itemId },
      }
    );

    if (response.data.success) {
      await dispatch(fetchCrfSettings());
    }

    return {
      ...response.data,
      deletedItem: { section, itemId },
    };
  } catch (error) {
    console.error('Delete item error:', error);
    return rejectWithValue(handleAxiosError(error));
  }
});

// UPDATE FOOTER
export const updateFooter = createAsyncThunk<
  { footer_text: string },
  { footer_text: string },
  { rejectValue: string }
>('crfSettings/updateFooter', async ({ footer_text }, { rejectWithValue, dispatch }) => {
  try {
    const response = await cmsApi.put<{ success: boolean; message: string; data: { footer_text: string } }>(
      `${API_BASE_URL}/crf-settings/footer`,
      {
        footer_text,
      }
    );

    if (response.data.success) {
      await dispatch(fetchCrfSettings());
    }

    return response.data.data;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

// UPDATE SUBMIT BUTTON
export const updateSubmitButton = createAsyncThunk<
  { submit_button_text: string },
  { submit_button_text: string },
  { rejectValue: string }
>('crfSettings/updateSubmitButton', async ({ submit_button_text }, { rejectWithValue, dispatch }) => {
  try {
    const response = await cmsApi.put<{ success: boolean; message: string; data: { submit_button_text: string } }>(
      `${API_BASE_URL}/crf-settings/submit-button`,
      {
        submit_button_text,
      }
    );

    if (response.data.success) {
      await dispatch(fetchCrfSettings());
    }

    return response.data.data;
  } catch (error) {
    return rejectWithValue(handleAxiosError(error));
  }
});

// ================= SLICE =================
const crfSettingsSlice = createSlice({
  name: 'crfSettings',
  initialState,
  reducers: {
    clearCrfError: (state) => {
      state.error = null;
    },
    clearCrfMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    resetCrfSettings: (state) => {
      state.data = null;
      state.error = null;
      state.success = false;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    // FETCH
    builder.addCase(fetchCrfSettings.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCrfSettings.fulfilled, (state, action: PayloadAction<CrfSettings>) => {
      state.loading = false;
      state.data = action.payload;
    });
    builder.addCase(fetchCrfSettings.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to fetch CRF settings';
    });

    // UPDATE PAGE HEADER
    builder.addCase(updatePageHeader.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updatePageHeader.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = 'Page header updated successfully';
      if (state.data) {
        state.data.title = action.payload.title;
        state.data.banner_image = action.payload.banner_image;
      }
    });
    builder.addCase(updatePageHeader.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to update page header';
    });

    // UPDATE CRF FILE
    builder.addCase(updateCrfFile.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateCrfFile.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = 'CRF file updated successfully';
      if (state.data) {
        state.data.crf_file = action.payload.crf_file;
      }
    });
    builder.addCase(updateCrfFile.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to update CRF file';
    });

    // ADD ITEM
    builder.addCase(addItem.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(addItem.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = action.payload.message || 'Item added successfully';
    });
    builder.addCase(addItem.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to add item';
    });

    // UPDATE ITEM
    builder.addCase(updateItem.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateItem.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = action.payload.message || 'Item updated successfully';
    });
    builder.addCase(updateItem.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to update item';
    });

    // DELETE ITEM
    builder.addCase(deleteItem.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteItem.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = action.payload.message || 'Item deleted successfully';
    });
    builder.addCase(deleteItem.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to delete item';
    });

    // UPDATE FOOTER
    builder.addCase(updateFooter.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateFooter.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = 'Footer updated successfully';
      if (state.data) {
        state.data.footer_text = action.payload.footer_text;
      }
    });
    builder.addCase(updateFooter.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to update footer';
    });

    // UPDATE SUBMIT BUTTON
    builder.addCase(updateSubmitButton.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateSubmitButton.fulfilled, (state, action) => {
      state.loading = false;
      state.success = true;
      state.message = 'Submit button updated successfully';
      if (state.data) {
        state.data.submit_button_text = action.payload.submit_button_text;
      }
    });
    builder.addCase(updateSubmitButton.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to update submit button';
    });
  },
});

export const {
  clearCrfError,
  clearCrfMessage,
  resetCrfSettings,
} = crfSettingsSlice.actions;

export default crfSettingsSlice.reducer;
