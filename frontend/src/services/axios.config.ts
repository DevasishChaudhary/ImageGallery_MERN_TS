import axios from "axios";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import type { IApiResponse } from "../types/api.types";

// axios's own request type has no "_retry", so we make a type that adds it
// "&" joins two types: everything from axios + our _retry
type RetryRequest = InternalAxiosRequestConfig & { _retry?: boolean };

// ─────────────────────────────────────────────────────
// AXIOS INSTANCE: every service uses this one
// ─────────────────────────────────────────────────────
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,    // root URL of the backend API (from .env)
  withCredentials: true,                    // lets the browser send the httpOnly cookie
});

// ─────────────────────────────────────────────────────
// REQUEST INTERCEPTOR: runs before EVERY request is sent
// no types needed here, TypeScript already knows what "config" is
// ─────────────────────────────────────────────────────
axiosInstance.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");    // string | null

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;   // attach it to the header
  }
  return config;                            // continue with the request
});

// ─────────────────────────────────────────────────────
// RESPONSE INTERCEPTOR: runs after EVERY response
// if the access token expired, get a new one and try again
// ─────────────────────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,                   // success -> return it as it is

  async (error: AxiosError) => {
    // the request that failed (undefined if it failed before it was even created)
    const originalRequest = error.config as RetryRequest | undefined;

    // a failed refresh call must not trigger another refresh (prevents an endless loop)
    if (!originalRequest || originalRequest.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }

    // 401 = token missing or expired. _retry makes sure we only try again once
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // the refresh token cookie is sent automatically
        // post<...> tells TypeScript what response.data looks like
        const response = await axiosInstance.post<IApiResponse<{ accessToken: string }>>("/auth/refresh");

        // first .data = axios's response body, second .data = our own "data" field
        const newAccessToken = response.data.data.accessToken;
        localStorage.setItem("accessToken", newAccessToken);

        // send the failed request again (the request interceptor attaches the new token)
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // the refresh token is expired too -> the user must log in again
        console.log("refresh failed:", (refreshError as AxiosError<IApiResponse>).response?.data);
        localStorage.removeItem("accessToken");
      }
    }

    return Promise.reject(error);           // all other errors go to the caller's catch
  }
);

export default axiosInstance;
