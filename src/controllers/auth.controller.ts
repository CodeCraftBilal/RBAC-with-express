import type { Request, Response } from "express";
import { createUser, findUserByEmail } from "../service/user.service.js";
import {
  signInAndCreateTokens,
  type JwtAuthPayload,
  type SessionMetadata,
} from "../service/auth.service.js";
import { compare } from "bcrypt";
import crypto from "crypto";
import { RefreshTokenModel } from "../models/refreshToken.model.js";

function getSessionMetadata(req: Request): SessionMetadata {
  return {
    deviceId: req.body.deviceId || crypto.randomUUID(),
    deviceName: req.body.deviceName,
    ipAddress: req.ip,
    userAgent: req.headers["user-agent"],
  };
}

export const signup = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  const isUserExist = await findUserByEmail(email);

  if (isUserExist)
    return res.status(409).json({
      error: true,
      message: "User Already Exit",
    });

  const user = await createUser(name, email, password, "user" );
  const metadata = getSessionMetadata(req);

  const tokens = await signInAndCreateTokens({
    sub: user.id,
    }, metadata);

  return res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    deviceId: metadata.deviceId,
    tokens, 
  });
};

export async function signin(req: Request, res: Response) {
  const { email, password } = req.body;

  const user = await findUserByEmail(email);

  if (!user) {
    return res
      .status(401)
      .json({ success: false, message: "User Does not exit" });
  }
  const isPasswordMatched = await compare(password, user.hashedPassword);

  if (!isPasswordMatched)
    return res
      .status(401)
      .json({ success: false, message: "Invalid credentials" });

  const payload: JwtAuthPayload = {
    sub: user.id,
  };

  const metadata = getSessionMetadata(req);
  const tokens = await signInAndCreateTokens(payload, metadata);

  return res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    deviceId: metadata.deviceId,
    tokens,
  });
}

export function protectedRoute(req: Request, res: Response) {
  return res.json({
    message: `User with id: ${req.user?.id} accessed a protected route`,
  });
}

export function adRoute(req: Request, res: Response) {
  return res.json({
    user: req.user,
    message: "This is an admin route"
  });
}

export async function refreshToken(req: Request, res: Response) {
  const user = req.user;
  const session = (req as any).session;

  if(!user || !session) return res.status(401).json({
    success: false,
    message: "User or session does not exit"
  });

  // Rotate token: remove old session
  await RefreshTokenModel.findByIdAndDelete(session._id);

  // Extract metadata from the request, but keep the deviceId from the session
  const metadata: SessionMetadata = {
    deviceId: session.deviceId,
    deviceName: session.deviceName,
    ipAddress: req.ip,
    userAgent: req.headers["user-agent"],
  };

  const tokens = await signInAndCreateTokens({
    sub: user.id,
  }, metadata);

  return res.status(200).json({
    user: {...user},
    deviceId: metadata.deviceId,
    tokens: {...tokens}
  })
}

export async function logout(req: Request, res: Response) {
  const session = (req as any).session;
  if (!session) {
    return res.status(401).json({ success: false, message: "No session found" });
  }

  await RefreshTokenModel.findByIdAndDelete(session._id);
  return res.json({ success: true, message: "Logged out successfully" });
}

export async function logoutAll(req: Request, res: Response) {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  await RefreshTokenModel.deleteMany({ userId: user.id });
  return res.json({ success: true, message: "Logged out of all devices successfully" });
}
