import { Router } from "express";
import { signup, login, refreshToken, logout, getMe } from "../controllers/auth.controller";
import protects from "../middlewares/auth.middleware";

// no types to write here: TypeScript infers that router is a Router,
// and the controllers already carry their own Request/Response types
const router = Router();

// every path below starts with /api/auth (that part is added in server.ts)

// public routes (no access token needed)
router.post("/signup", signup);             // POST /api/auth/signup
router.post("/login", login);               // POST /api/auth/login
router.post("/refresh", refreshToken);      // POST /api/auth/refresh (uses the cookie)

// protected routes (access token needed)
// protects runs first and sets req.user, then the controller runs.
// this order is why "req.user!" is safe inside logout and getMe
router.get("/me", protects, getMe);         // GET  /api/auth/me
router.post("/logout", protects, logout);   // POST /api/auth/logout

export default router;
