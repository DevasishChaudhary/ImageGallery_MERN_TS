import axiosInstance from "./axios.config";
import type { IApiResponse } from "../types/api.types";
import type { ISignupBody, ILoginBody, IUserInfo } from "../types/auth.types";

// ─────────────────────────────────────────────────────
// HOW TO READ THE TYPES IN THIS FILE
//
// axiosInstance.post<X>(...)      -> response.data has the type X
// Promise<IApiResponse<{...}>>    -> what the page gets after "await"
// return response.data            -> the backend body: { success, message, data }
// ─────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────
// SIGNUP: creates the account only, the user logs in afterwards
// (the backend sends no token here, so there is nothing to store)
// ─────────────────────────────────────────────────────
export const signup = async (data: ISignupBody): Promise<IApiResponse<{ user: IUserInfo }>> => {
  const response = await axiosInstance.post<IApiResponse<{ user: IUserInfo }>>("/auth/signup", data);
  return response.data;
};

// ─────────────────────────────────────────────────────
// LOGIN: stores the access token in localStorage
// (the refresh token is stored in an httpOnly cookie by the backend)
// ─────────────────────────────────────────────────────
export const login = async (data: ILoginBody): Promise<IApiResponse<{ accessToken: string }>> => {
  const response = await axiosInstance.post<IApiResponse<{ accessToken: string }>>("/auth/login", data);

  localStorage.setItem("accessToken", response.data.data.accessToken);
  return response.data;
};

// ─────────────────────────────────────────────────────
// LOGOUT: Promise<void> = it finishes, but gives nothing back
// ─────────────────────────────────────────────────────
export const logout = async (): Promise<void> => {
  await axiosInstance.post("/auth/logout");   // the backend clears the cookie + database
  localStorage.removeItem("accessToken");
};

// ─────────────────────────────────────────────────────
// GET ME: asks the backend who the logged in user is
// used by AuthContext on page load, the token is attached by the axios interceptor
// ─────────────────────────────────────────────────────
export const getMe = async (): Promise<IApiResponse<{ user: IUserInfo }>> => {
  const response = await axiosInstance.get<IApiResponse<{ user: IUserInfo }>>("/auth/me");
  return response.data;
};
