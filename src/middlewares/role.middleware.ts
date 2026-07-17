import type { Request, Response, NextFunction } from "express";
import type { Role } from "../types/user.types.js";

export const authorize = (...roles: [Role, ...Role[]]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = req.user?.role;

    if (!userRole || !roles.includes(userRole)) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    next();
    return;
  };
};
