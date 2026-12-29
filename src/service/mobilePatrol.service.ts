import api, { handleApiResponse } from "./api.service";

const BASE = "/admin/mobile-patrol";

export const mobilePatrolService = {
  options: () => handleApiResponse(api.get(`${BASE}/options`)),
  vehicles: () => handleApiResponse(api.get(`${BASE}/vehicles`)),
  createVehicle: (data: { name: string; plate_number?: string }) =>
    handleApiResponse(api.post(`${BASE}/vehicles`, data)),
  preview: (data: unknown) => handleApiResponse(api.post(`${BASE}/preview`, data)),
  create: (data: unknown) => handleApiResponse(api.post(BASE, data)),
  operations: () => handleApiResponse(api.get(`${BASE}/operations`)),
  unbilled: (clientId?: number) =>
    handleApiResponse(api.get(`${BASE}/unbilled`, { params: clientId ? { client_id: clientId } : {} })),
  show: (dutyId: number) => handleApiResponse(api.get(`${BASE}/${dutyId}`)),
  publish: (dutyId: number, data?: { guard_id?: number; vehicle_id?: number }) =>
    handleApiResponse(api.post(`${BASE}/${dutyId}/publish`, data || {})),
};
