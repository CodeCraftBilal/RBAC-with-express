import Jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { RefreshTokenModel } from "../models/refreshToken.model.js";
import { UserModel } from "../models/user.model.js";

export interface JwtAuthPayload {
  sub: string;
  sessionId?: string;
}

export interface SessionMetadata {
  deviceId: string;
  deviceName?: string | undefined;
  ipAddress?: string | undefined;
  userAgent?: string | undefined;
}

export async function signInAndCreateTokens(
  payload: JwtAuthPayload,
  metadata: SessionMetadata,
) {
  const sessionId = new mongoose.Types.ObjectId().toString();
  const tokenPayload = { ...payload, sessionId };
  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = await generateRefreshToken(tokenPayload, metadata);
  console.log("Tokens generated");
  return {
    accessToken: accessToken,
    refreshToken: refreshToken,
  };
}

export async function validateJwtUser(userId: string) {
  console.log("current user id: ", userId);
  const user = await UserModel.findById(userId);
  console.log("current user: ", user);
  if (!user) return null;
  const currentUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  return currentUser;
}

const generateAccessToken = (payload: JwtAuthPayload) => {
  const accessToken = Jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as any,
  });
  return accessToken;
};

const generateRefreshToken = async (
  payload: JwtAuthPayload,
  metadata: SessionMetadata,
) => {
  const refreshToken = Jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as any,
  });

  try {
    const hashedToken = await bcrypt.hash(refreshToken, 10);
    const decoded = Jwt.decode(refreshToken) as Jwt.JwtPayload;
    const expiresAt = new Date((decoded.exp as number) * 1000);

    const sessionData: any = {
      _id: payload.sessionId as string,
      userId: payload.sub,
      hashedToken,
      deviceId: metadata.deviceId,
      expiresAt,
    };

    if (metadata.deviceName) sessionData.deviceName = metadata.deviceName;
    if (metadata.ipAddress) sessionData.ipAddress = metadata.ipAddress;
    if (metadata.userAgent) sessionData.userAgent = metadata.userAgent;

    await RefreshTokenModel.create(sessionData);
    return refreshToken;
  } catch (err) {
    console.log("Error in generating refreshToken ", err);
    return;
  }
};
