// service/duty-schedule.service.ts

import { ApiResponse } from "@/app/types/api.types";
import {
  CreateDutyScheduleDto,
  DutySchedule,
  DutyScheduleParams,
  UpdateDutyScheduleDto,
} from "@/app/types/duty-schedule";
import api, { handleApiResponse } from "./api.service";

export const dutyScheduleService = {
  // Get all duty schedules
  getDutySchedules: (params?: DutyScheduleParams) =>
    handleApiResponse(
      api.get<ApiResponse<{
        items: DutySchedule[];
        data: {
          current_page: number;
          last_page: number;
          total: number;
          per_page: number;
        };
      }>>('/admin/duty-schedules', { params })
    ),

  // Get single duty schedule
  getDutySchedule: (id: number) =>
    handleApiResponse(
      api.get<ApiResponse<{ item: DutySchedule }>>(
        `/admin/duty-schedules/${id}`
      )
    ),

  // Create duty schedule
  createDutySchedule: (data: CreateDutyScheduleDto) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: DutySchedule; message: string }>>(
        '/admin/duty-schedules',
        data
      )
    ),

  // Update duty schedule
  updateDutySchedule: (id: number, data: UpdateDutyScheduleDto) =>
    handleApiResponse(
      api.put<ApiResponse<{ item: DutySchedule; message: string }>>(
        `/admin/duty-schedules/${id}`,
        data
      )
    ),

  // Toggle duty schedule status
  toggleStatus: (id: number, isActive: boolean) =>
    handleApiResponse(
      api.patch<ApiResponse<{ item: DutySchedule; message: string }>>(
        `/admin/duty-schedules/${id}/change-status`,
        { is_active: isActive }
      )
    ),

  // Delete duty schedule
  deleteDutySchedule: (id: number) =>
    handleApiResponse(
      api.delete<ApiResponse<{ message: string }>>(
        `/admin/duty-schedules/${id}`
      )
    ),

  previewChange: (
    id: number,
    data: {
      action: string;
      date?: string;
      from_date?: string;
      to_date?: string;
      effective_date?: string;
      until_date?: string;
      site_wide?: boolean;
      cancel_assignments?: boolean;
      assign_from_plan?: boolean;
      regenerate?: boolean;
    }
  ) =>
    handleApiResponse(
      api.post<ApiResponse<{
        item: {
          will_change: { id: number; title: string; duty_date: string }[];
          locked: { id: number; title: string; duty_date: string }[];
          standing_schedule_changes: boolean;
          shifts?: {
            id: number;
            title: string;
            duty_date: string | null;
            start_datetime?: string | null;
            end_datetime?: string | null;
            status?: string | null;
            is_running?: boolean;
            is_upcoming?: boolean;
            checked_in?: boolean;
            can_edit?: boolean;
          }[];
        };
      }>>(`/admin/duty-schedules/${id}/change-preview`, data)
    ),

  cancelDate: (id: number, data: { date: string; site_wide?: boolean; cancel_assignments?: boolean }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/cancel-date`,
        data
      )
    ),

  restoreDate: (id: number, data: { date: string; site_wide?: boolean; assign_from_plan?: boolean }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/restore-date`,
        data
      )
    ),

  disable: (id: number, data: { site_wide?: boolean }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/disable`,
        data
      )
    ),

  addDate: (id: number, data: { date: string; site_wide?: boolean }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/add-date`,
        data
      )
    ),

  moveDate: (
    id: number,
    data: { from_date: string; to_date: string; site_wide?: boolean }
  ) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/move-date`,
        data
      )
    ),

  cancelUnstarted: (
    id: number,
    data: { effective_date: string; until_date?: string; site_wide?: boolean; cancel_assignments?: boolean }
  ) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/cancel-unstarted`,
        data
      )
    ),

  pause: (
    id: number,
    data: { effective_date: string; until_date?: string; site_wide?: boolean; cancel_assignments?: boolean }
  ) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/pause`,
        data
      )
    ),

  resume: (id: number, data: { site_wide?: boolean; regenerate?: boolean }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/resume`,
        data
      )
    ),

  stop: (id: number, data: { effective_date: string; site_wide?: boolean; cancel_assignments?: boolean }) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: unknown; message: string }>>(
        `/admin/duty-schedules/${id}/stop`,
        data
      )
    ),
};
