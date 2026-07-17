import type { Request, Response, NextFunction } from "express";
import { verifyRefreshToken } from "../utility/jwt.js";
import { validateJwtUser } from "../service/auth.service.js";

export async function authenticateRefreshToken(req: Request, res: Response, next: NextFunction) {
    const body = req.body;
    const bearerToken = body.refreshToken;
    if(!bearerToken) return res.status(401).json({
        success: false,
        message: "Unauthorized"
    })

    const token = bearerToken.split(" ")[1];

    console.log("Token: ", token)
    const result = await verifyRefreshToken(token);

    console.log("result: ", result)
    if(!result || !result.payload) return res.status(401).json({
        success: false,
        message: "Invalid or Expired Refresh Token"
    })

    const user = await validateJwtUser(result.payload.sub);

    if(!user) return res.status(401).json({
        success: false,
        message: "User Not found"
    });
    
    req.user = user;
    (req as any).session = result.session;
    next();
    return;
}