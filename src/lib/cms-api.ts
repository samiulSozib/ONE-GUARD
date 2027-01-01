import axios from "axios";

const API_ROOT = process.env.NEXT_PUBLIC_API_URL || "https://ogs.api.v1.1guardsecurity.com/api/v1";

export const CMS_API_BASE_URL = `${API_ROOT.replace(/\/$/, "")}/admin/cms`;

const cmsApi = axios.create({
  baseURL: CMS_API_BASE_URL,
});

cmsApi.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default cmsApi;
