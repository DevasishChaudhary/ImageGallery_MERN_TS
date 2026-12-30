import { Request, Response } from "express";
import { Ssignup, Slogin, SrefreshAccessToken, Slogout, SgetMe } from "../services/auth.service";
import type { IApiResponse } from "../types/api.types";
import type { ISignupBody, ILoginBody, IUserInfo, IRefreshResult } from "../types/auth.types";

// ─────────────────────────────────────────────────────
// HOW TO READ THE TYPES IN THIS FILE
//
// Request<{}, {}, ISignupBody>
//   Request takes 3 types in this order: <URL params, response body, request body>
//   {} = "nothing special here", we only care about the 3rd one: what req.body looks like
//   (this only helps while coding, it does NOT check what the user really sent)
//
// Response<IApiResponse<IUserInfo>>
//   res.json() only accepts { success, message, data? } and data must be an IUserInfo
//
// Promise<void>
//   an async function always returns a Promise; void = we send a response, we don't return a value
//
// (error as Error).message
//   in catch, TypeScript gives error the type "unknown" (anything can be thrown),
//   so we tell it "treat this as an Error" before reading .message
// ─────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────
// SIGNUP: POST /api/auth/signup
// ─────────────────────────────────────────────────────
export const signup = async (
  req: Request<{}, {}, ISignupBody>,
  res: Response<IApiResponse<{ user: IUserInfo }>>
): Promise<void> => {
  try {
    const { name, email, password } = req.body;               // TypeScript knows these are strings
    const result = await Ssignup({ name, email, password });  // call the service

    res.status(201).json({
      success: true,
      message: "User is registered successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// LOGIN: POST /api/auth/login
// ─────────────────────────────────────────────────────
export const login = async (
  req: Request<{}, {}, ILoginBody>,
  res: Response<IApiResponse<{ accessToken: string }>>
): Promise<void> => {
  try {
    const { email, password } = req.body;
    const result = await Slogin({ email, password });

    // send the refresh token in an httpOnly cookie
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,                       // frontend JavaScript cannot read it
      secure: false,                        // set to true in production (https)
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000,     // 30 days in milliseconds
    });

    // only the access token goes in the response body
    res.status(200).json({
      success: true,
      message: "User is logged in successfully",
      data: { accessToken: result.accessToken },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// REFRESH TOKEN: POST /api/auth/refresh
// ─────────────────────────────────────────────────────
export const refreshToken = async (
  req: Request,
  res: Response<IApiResponse<IRefreshResult>>
): Promise<void> => {
  try {
    // req.cookies has the type "any", so we write the real type ourselves:
    // a string, or undefined when the browser sent no cookie
    const token: string | undefined = req.cookies.refreshToken;

    const result = await SrefreshAccessToken(token);

    res.status(200).json({
      success: true,
      message: "Token is refreshed successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// LOGOUT: POST /api/auth/logout (protected)
// ─────────────────────────────────────────────────────
export const logout = async (req: Request, res: Response<IApiResponse>): Promise<void> => {
  try {
    // req.user is optional in the type (user?: IJwtPayload).
    // "!" = "I'm sure it exists": the protects middleware runs first and sets it
    const userId = req.user!.userId;

    await Slogout(userId);                  // remove the refresh token from the database
    res.clearCookie("refreshToken");        // remove the cookie from the browser

    res.status(200).json({ success: true, message: "User is logged out successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// GET ME: GET /api/auth/me (protected)
// ─────────────────────────────────────────────────────
export const getMe = async (
  req: Request,
  res: Response<IApiResponse<{ user: IUserInfo }>>
): Promise<void> => {
  try {
    // the id comes from the verified token, never from the request body
    const userId = req.user!.userId;

    const user = await SgetMe(userId);

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: { user },
    });
  } catch (error) {
    res.status(404).json({ success: false, message: (error as Error).message });
  }
};
