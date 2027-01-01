// app/types/policy.type.ts

export interface Category {
  id: number;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Policy {
  id: number;
  title: string;
  description: string;
  category_id: number | null;
  category: Category | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoriesResponse {
  success: boolean;
  message: string;
  count: number;
  data: Category[];
}

export interface CategoryResponse {
  success: boolean;
  data: Category;
}

export interface PoliciesByCategoryResponse {
  success: boolean;
  message: string;
  count: number;
  data: {
    category: Category;
    policies: Policy[];
  };
}

export interface PoliciesResponse {
  success: boolean;
  message: string;
  count: number;
  data: Policy[];
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
}

export interface PoliciesState {
  policies: Policy[];
  selectedPolicy: Policy | null;
  categories: Category[];
  selectedCategory: Category | null;
  policiesByCategory: {
    category: Category;
    policies: Policy[];
  } | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
  count: number;
  categoryCount: number;
}

// Create/Update types
export interface CreatePolicyPayload {
  title: string;
  description: string;
  category_id?: number | null;
  isActive?: boolean;
}

export interface UpdatePolicyPayload {
  id: number;
  title?: string;
  description?: string;
  category_id?: number | null;
  isActive?: boolean;
}
