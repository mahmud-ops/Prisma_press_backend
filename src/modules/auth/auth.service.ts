import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import type { AuthPayload } from "./auth.interface";
import Jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../config";
import { jwtUtils } from "../../utils/jwt";
import { error } from "node:console";

const longinUserIntoDB = async (payload: AuthPayload) => {
  const { email, password } = payload;

  // logic:
  // 1. Check if user exists
  // 2. Check if user is blocked
  // 3. Match password
  // 4. Generate token

  // 1
  const user = await prisma.user.findUniqueOrThrow({
    where: { email },
  });

  // 2
  if (user.activeStatus == "BLOCKED") {
    throw new Error("Your account is blocked, contact support");
  }

  // 3
  const matchPassword = await bcrypt.compare(password, user.password);

  if (!matchPassword) {
    throw new Error("Incorrect password");
  }

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  // 4
  const accessToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret,
    config.jwt_access_expires_in as SignOptions,
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_refresh_secret,
    config.jwt_refresh_expires_in as SignOptions,
  );

  return {
    accessToken,
    refreshToken,
  };
};

const refreshToken = async (refreshToken: string) => {
  // 1. verify token

  const verifiedRefreshToken = jwtUtils.verifyToken(
    refreshToken,
    config.jwt_refresh_secret,
  );

  if (typeof verifiedRefreshToken === "string")
    throw new Error(verifiedRefreshToken);

  // 2. Get user info from verified token
  const { id } = verifiedRefreshToken;

  const user = await prisma.user.findUniqueOrThrow({
    where: { id },
  });

  // 3. Check if user is blocked
  if (user.activeStatus === "BLOCKED")
    throw new Error("Your account is blocked, please contact support !");

  // 4. Generate new access token
  const jwtPayload = {
    id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret,
    config.jwt_access_expires_in as SignOptions,
  );

  return { accessToken };
};

export const authservice = {
  longinUserIntoDB,
  refreshToken,
};
