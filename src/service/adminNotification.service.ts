import { ApiResponse } from "@/app/types/api.types"
import api, { handleApiResponse } from "./api.service"

export interface AdminInboxItem {
  id: number
  title: string
  message: string
  type: string
  entity_id: number | null
  screen: string | null
  data: Record<string, unknown>
  is_read: boolean
  read_at: string | null
  created_at: string
  updated_at?: string
}

export interface AdminSosItem {
  id: number
  guard_id: number
  guard_name: string | null
  guard_code: string | null
  guard_assignment_id: number | null
  site_id: number | null
  site_name: string | null
  latitude: number | null
  longitude: number | null
  status: string
  started_at: string | null
  resolved_at: string | null
  resolved_by: number | null
  resolved_by_role: string | null
  notes: string | null
}

export const adminNotificationService = {
  list: (params?: Record<string, string | number | boolean>) =>
    handleApiResponse(
      api.get<ApiResponse<{ items: AdminInboxItem[]; unread_count: number }>>(
        "/admin/notifications",
        { params }
      )
    ),

  markRead: (id: number) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: AdminInboxItem }>>(`/admin/notifications/${id}/read`)
    ),

  markConversationRead: (conversation_key: string) =>
    handleApiResponse(
      api.post<ApiResponse<{ unread_count: number }>>(
        "/admin/notifications/conversations/read",
        { conversation_key }
      )
    ),

  markAllRead: () =>
    handleApiResponse(
      api.post<ApiResponse<{ unread_count: number }>>("/admin/notifications/read-all")
    ),

  listSos: (params?: Record<string, string | number>) =>
    handleApiResponse(
      api.get<ApiResponse<{ items: AdminSosItem[]; active_count: number }>>(
        "/admin/sos",
        { params }
      )
    ),

  resolveSos: (id: number, notes?: string) =>
    handleApiResponse(
      api.post<ApiResponse<{ item: AdminSosItem }>>(`/admin/sos/${id}/resolve`, {
        notes,
      })
    ),
}
