// types/app-settings.types.ts

export interface AppSettings {
  id: number;
  site_title: string;
  logo: string;
  favicon: string;
  phone: string;
  email: string;
  address: string;
  phone1: string;
  email1: string;
  address1: string;
  facebook: string;
  twitter: string;
  linkedin: string;
  instagram: string;
  copyright_text: string;
  meta_title: string;
  meta_description: string;
  createdAt: string;
  updatedAt: string;
  ppo?: string; // Assuming this is a new field, adjust as necessary
  ppo1?: string; // Assuming this is a new field, adjust as necessary
}

export interface AppSettingsResponse {
  success: boolean;
  message: string;
  data: AppSettings;
}

export interface AppSettingsState {
  settings: AppSettings | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
}

// API Error response type
export interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message: string;
}

// Form data type for updates
export interface AppSettingsFormData {
  site_title: string;
  phone: string;
  email: string;
  address: string;
  facebook: string;
  twitter: string;
  linkedin: string;
  instagram: string;
  copyright_text: string;
  meta_title: string;
  meta_description: string;
  logo: File | null;
  favicon: File | null;
  existingLogo?: string;
  existingFavicon?: string;
  ppo?: string; // Assuming this is a new field, adjust as necessary
  ppo1?: string; // Assuming this is a new field, adjust as necessary
}
