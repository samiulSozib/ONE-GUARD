import { ApiResponse } from "@/app/types/api.types";
import api, { handleApiResponse } from "./api.service";

export interface ClientShiftChangeRequest {
  id: number;
  client_id: number;
  site_id: number | null;
  duty_schedule_id: number | null;
  duty_id: number | null;
  change_type: string;
  apply_scope: string;
  effective_date: string | null;
  payload: Record<string, unknown> | null;
  client_notes: string | null;
  status: string;
  admin_notes: string | null;
  client?: { company_name?: string | null; full_name?: string | null };
  site?: { site_name?: string | null };
}

export const shiftChangeRequestService = {
  list: (params?: { page?: number; per_page?: number; status?: string }) =>
    handleApiResponse(
      api.get<ApiResponse<{ items: ClientShiftChangeRequest[] }>>(
        "/admin/client-shift-change-requests",
        { params }
      )
    ),

  apply: (id: number, data?: { site_wide?: boolean; admin_notes?: string }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: ClientShiftChangeRequest; message: string }>>(
        `/admin/client-shift-change-requests/${id}/apply`,
        data || {}
      )
    ),

  reject: (id: number, data?: { admin_notes?: string }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: ClientShiftChangeRequest; message: string }>>(
        `/admin/client-shift-change-requests/${id}/reject`,
        data || {}
      )
    ),

  markApplied: (id: number, data?: { admin_notes?: string }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: ClientShiftChangeRequest; message: string }>>(
        `/admin/client-shift-change-requests/${id}/mark-applied`,
        data || {}
      )
    ),
};
