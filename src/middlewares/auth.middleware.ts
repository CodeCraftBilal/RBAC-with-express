import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utility/jwt.js";
import { validateJwtUser } from "../service/auth.service.js";

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const accessToken = req.headers.authorization;
  const token = accessToken?.split(" ")[1];

  if (!token)
    return res.status(401).json({ success: false, message: "Unauthorized" });
  try {
    const payload = verifyAccessToken(token);

    if(!payload) 
      return res.status(401).json({ success: false, message: "Unauthorized" });
    
    const user = await validateJwtUser(payload.sub);

    console.log("user: ", user)
    if(!user) 
      return res.status(401).json({ success: false, message: "User Not found" });

    req.user = user;
    console.log("Payload: ", payload)
    next()
    return;
  } catch (err) {
    return res.status(401).json({
        success: false,
        message: "Invalid or Expired access token"
    })
  }
};
