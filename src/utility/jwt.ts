import { env } from "../config/env.js";
import type { JwtAuthPayload } from "../service/auth.service.js";
import Jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { RefreshTokenModel } from "../models/refreshToken.model.js";

export function verifyAccessToken(token: string): JwtAuthPayload {
  return Jwt.verify(token, env.ACCESS_TOKEN_SECRET) as JwtAuthPayload;
}

export const verifyRefreshToken = async (token: string) => {
  try {
    const payload = Jwt.verify(token, env.REFRESH_TOKEN_SECRET) as JwtAuthPayload;

    if (!payload.sessionId) {
      return null;
    }

    const session = await RefreshTokenModel.findById(payload.sessionId);

    if (!session || session.revoked) {
      return null;
    }

    const isMatched = await bcrypt.compare(token, session.hashedToken);
    if (isMatched) return { payload, session };
    return null;
  } catch (err) {
    console.log("Error verifying refreshToken", err);
    return null;
  }
};
