import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { IJwtPayload } from "../types/auth.types";

// ─────────────────────────────────────────────────────
// Express's Request has no "user" property, so we ADD it to the type.
// This lives in the same file that uses it (ts-node doesn't load stray .d.ts files)
// ─────────────────────────────────────────────────────
declare global {
  namespace Express {
    interface Request {
      user?: IJwtPayload;      // set by this middleware after the token is verified
    }
  }
}

const protects = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // 1. get the token from the request header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ success: false, message: "No access token provided" });
      return;
    }

    // 2. extract the token (remove the "Bearer " part)
    const accessToken = authHeader.split(" ")[1];

    // 3. verify it with the secret; "as IJwtPayload" tells TypeScript what's inside
    const decoded = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET!) as IJwtPayload;

    // 4. attach the user info to the request
    req.user = decoded;

    // 5. move to the next step (the controller)
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: "Invalid or expired access token" });
  }
};

export default protects;