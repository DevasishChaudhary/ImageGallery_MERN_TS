import { useState } from "react";
import type { SubmitEvent } from "react";
import type { AxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FaCamera, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { login, getMe } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";
import type { IApiResponse } from "../types/api.types";

// a page receives no props, so there is no Props interface here
const LoginPage = () => {
  const { setUser } = useAuth();              // accepts an IUserInfo or null
  const navigate = useNavigate();

  // no types needed: TypeScript sees "" (string) and false (boolean)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();                       // stop the browser from reloading the page
    setLoading(true);
    setError("");

    try {
      await login({ email, password });       // must match ILoginBody, saves the accessToken
      const result = await getMe();           // asks the backend who we are
      setUser(result.data.user);              // TypeScript knows this is an IUserInfo
      navigate("/imagegallery");
    } catch (error) {
      setError((error as AxiosError<IApiResponse>).response?.data?.message || "An error occurred during login");
    } finally {
      setLoading(false);                      // runs after success AND after an error
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#12001f] px-4 py-6">
      <div className="w-full max-w-md rounded-2xl border-2 border-gray-600 bg-gray-900 p-6 sm:p-8 shadow-2xl">
        {/* Logo + heading */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-gray-600 bg-gray-800 text-2xl text-white">
            <FaCamera />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-sm text-gray-400">Log in to your ImageGallery account</p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div className="relative">
            <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-600 bg-gray-800 py-2.5 pl-10 pr-3 text-white placeholder-gray-400 outline-none transition focus:border-gray-400 focus:ring-1 focus:ring-gray-400"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-600 bg-gray-800 py-2.5 pl-10 pr-10 text-white placeholder-gray-400 outline-none transition focus:border-gray-400 focus:ring-1 focus:ring-gray-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword((show) => !show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-300">
          Don't have an account?{" "}
          <Link to="/signup" className="font-semibold text-blue-400 hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
