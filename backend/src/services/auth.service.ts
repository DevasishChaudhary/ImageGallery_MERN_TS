import jwt from "jsonwebtoken";
import User from "../models/User.model";
import type {
  ISignupBody,
  ILoginBody,
  IJwtPayload,
  IUserInfo,
  ILoginResult,
  IRefreshResult,
} from "../types/auth.types";

// ─────────────────────────────────────────────────────
// TOKEN HELPERS (not exported: only used inside this file)
// ─────────────────────────────────────────────────────
const generateAccessToken = (userId: string, email: string): string => {
  const payload: IJwtPayload = { userId, email };
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET!, { expiresIn: "15m" });
};

const generateRefreshToken = (userId: string, email: string): string => {
  const payload: IJwtPayload = { userId, email };
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, { expiresIn: "30d" });
};

// ─────────────────────────────────────────────────────
// SIGNUP: creates the account only (no tokens)
// ─────────────────────────────────────────────────────
export const Ssignup = async ({ name, email, password }: ISignupBody): Promise<{ user: IUserInfo }> => {
  // 1. check if the user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("Email is already registered");
  }

  // 2. create the user (the password is hashed by the pre-save hook)
  const user = await User.create({ name, email, password });

  // 3. return only safe info
  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
  };
};

// ─────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────
export const Slogin = async ({ email, password }: ILoginBody): Promise<ILoginResult> => {
  // 1. find the user
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Invalid email or password");
  }

  // 2. compare the typed password with the stored hash
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  // 3. create both tokens
  const accessToken = generateAccessToken(user._id.toString(), user.email);
  const refreshToken = generateRefreshToken(user._id.toString(), user.email);

  // 4. save the refresh token in the database
  user.refreshToken = refreshToken;
  await user.save();

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
  };
};

// ─────────────────────────────────────────────────────
// REFRESH: a new access token from the refresh token
// ─────────────────────────────────────────────────────
export const SrefreshAccessToken = async (refreshToken: string | undefined): Promise<IRefreshResult> => {
  if (!refreshToken) {
    throw new Error("Refresh token not provided");
  }

  // 1. verify it with the REFRESH secret
  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as IJwtPayload;

  // 2. it must match the one stored for this user
  const user = await User.findById(decoded.userId);
  if (!user || user.refreshToken !== refreshToken) {
    throw new Error("Invalid refresh token");
  }

  // 3. issue a new access token
  const newAccessToken = generateAccessToken(user._id.toString(), user.email);

  return { accessToken: newAccessToken };
};

// ─────────────────────────────────────────────────────
// LOGOUT: remove the stored refresh token
// ─────────────────────────────────────────────────────
export const Slogout = async (userId: string): Promise<void> => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

// ─────────────────────────────────────────────────────
// GET ME: the logged in user's info
// ─────────────────────────────────────────────────────
export const SgetMe = async (userId: string): Promise<IUserInfo> => {
  const user = await User.findById(userId).select("name email");
  if (!user) {
    throw new Error("User not found");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
};