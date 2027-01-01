// types/section.types.ts

// Section Item Interface
export interface SectionItem {
  id: number;
  section_id: number;
  title: string;
  subTitle: string;
  image: string | null;
  content: string;
  features: string | null; // JSON string in database
  createdAt: string;
  updatedAt: string;
}

// Parsed Section Item with features as array
export interface ParsedSectionItem extends Omit<SectionItem, 'features'> {
  features: string[];
}

// Section Interface
export interface Section {
  id: number;
  name: string;
  slug: string;
  status: boolean;
  header: string;
  title: string;
  subTitle: string;
  createdAt: string;
  updatedAt: string;
  sectionitems?: SectionItem[]; // Note: lowercase 'sectionitems' as per API
}

// Parsed Section with parsed SectionItems
export interface ParsedSection extends Omit<Section, 'sectionitems'> {
  sectionitems: ParsedSectionItem[]; // Keep the same name as API
}

export interface SectionsResponse {
  success: boolean;
  message: string;
  count: number;
  data: Section[];
}

export interface SingleSectionResponse {
  success: boolean;
  data: Section;
}

export interface SectionState {
  sections: ParsedSection[];
  selectedSection: ParsedSection | null;
  selectedSectionItem: ParsedSectionItem | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
  count: number;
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

// Section Form Data
export interface SectionFormData {
  name: string;
  slug: string;
  status: boolean;
  header: string;
  title: string;
  subTitle: string;
}

// Section Item Form Data
export interface SectionItemFormData {
  section_id: number;
  title: string;
  subTitle: string;
  content: string;
  features: string[];
  image: File | null;
  existingImage?: string;
}