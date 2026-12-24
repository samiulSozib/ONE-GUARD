import { ApiResponse } from "@/app/types/api.types";
import api, { handleApiResponse } from "./api.service";
import { Duty, DutyParams, TwelveHourFallbackDto, UpdateDutyDto } from "@/app/types/duty";

export const dutyService = {
  getDuties: (params?: DutyParams) =>
    handleApiResponse(
      api.get<ApiResponse<{
        items: Duty[];
        data: {
          current_page: number;
          last_page: number;
          total: number;
          per_page: number;
        };
      }>>("/admin/duties", { params })
    ),

  getDuty: (id: number, params?: { include?: string[] }) =>
    handleApiResponse(
      api.get<ApiResponse<{ item: Duty }>>(`/admin/duties/${id}/show`, { params })
    ),

  createDuty: (data: FormData | Partial<Duty>) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: Duty }>>("/admin/duties", data, {
        headers:
          data instanceof FormData
            ? { "Content-Type": "multipart/form-data" }
            : undefined,
      })
    ),

  updateDuty: (id: number, data: FormData | UpdateDutyDto) =>
    handleApiResponse(
      api.put<ApiResponse<{ item: Duty }>>(`/admin/duties/${id}`, data, {
        headers:
          data instanceof FormData
            ? { "Content-Type": "multipart/form-data" }
            : undefined,
      })
    ),

  deleteDuty: (id: number) =>
    handleApiResponse(api.delete<ApiResponse<void>>(`/admin/duties/${id}`)),

  /**
   * Duty workflow lifecycle: pending | approved | completed
   * (stored on duties.status — use PUT, not change-status)
   */
  updateWorkflowStatus: (id: number, status: string) =>
    handleApiResponse(
      api.put<ApiResponse<{ item: Duty }>>(`/admin/duties/${id}`, { status })
    ),

  /**
   * Enable / disable duty occurrence (duties.is_active)
   */
  setActive: (id: number, is_active: boolean) =>
    handleApiResponse(
      api.get<ApiResponse<{ message: string }>>(
        `/admin/duties/${id}/change-status`,
        { params: { is_active: is_active ? 1 : 0 } }
      )
    ),

  /** @deprecated Use updateWorkflowStatus or setActive */
  toggleStatus: (id: number, status: string) =>
    handleApiResponse(
      api.put<ApiResponse<{ item: Duty }>>(`/admin/duties/${id}`, { status })
    ),

  applyTwelveHourFallback: (data: TwelveHourFallbackDto) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        "/admin/duties/twelve-hour-fallback",
        data
      )
    ),

  previewCancel: (
    id: number,
    params?: {
      action?: string;
      site_wide?: boolean;
      exclude_schedule_date?: boolean;
      restore_schedule_date?: boolean;
    }
  ) =>
    handleApiResponse(
      api.get<ApiResponse<{
        item: {
          will_change: { id: number; title: string; duty_date: string | null }[];
          locked: { id: number; title: string; duty_date: string | null }[];
          standing_schedule_changes: boolean;
          assignment_count?: number;
        };
      }>>(`/admin/duties/${id}/cancel-preview`, { params })
    ),

  cancelDuty: (
    id: number,
    data?: {
      exclude_schedule_date?: boolean;
      cancel_assignments?: boolean;
      site_wide?: boolean;
    }
  ) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duties/${id}/cancel`,
        data || {}
      )
    ),

  disableDuty: (id: number, data?: { cancel_assignments?: boolean }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duties/${id}/disable`,
        data || {}
      )
    ),

  restoreDuty: (
    id: number,
    data?: { assign_from_plan?: boolean; restore_schedule_date?: boolean }
  ) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duties/${id}/restore`,
        data || {}
      )
    ),

  unassignDuty: (id: number) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duties/${id}/unassign`
      )
    ),
};
