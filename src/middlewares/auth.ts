import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import type { Role } from "../../generated/prisma/enums";
import { jwtUtils } from "../utils/jwt";
import config from "../config";
import HttpStatus from "http-status";
import { prisma } from "../lib/prisma";

export const auth = (...requiredRoles: Role[]) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.accessToken
      ? req.cookies.accessToken
      : req.headers.authorization?.startsWith("Bearer")
        ? req.headers.authorization?.split(" ")[1]
        : req.headers.authorization;

    if (!token) {
      throw new Error(
        "You're not logged in , please log in to access this resource",
      );
    }
    const verifiedToken = jwtUtils.verifyToken(token, config.jwt_access_secret);

    if (typeof verifiedToken === "string") throw new Error(verifiedToken);

    const { id, name, email, role } = verifiedToken;

    if (requiredRoles.length && !requiredRoles.includes(role)) {
      return res.status(HttpStatus.FORBIDDEN).json({
        success: false,
        statusCode: HttpStatus.FORBIDDEN,
        message: "Forbidden, you don't have access to these resources !!",
      });
    }

    const user = await prisma.user.findUniqueOrThrow({
      where: {
        id,
        name,
        email,
        role,
      },
    });

    if (!user) throw new Error("User not found, please log in.");
    if (user.activeStatus == "BLOCKED")
      throw new Error("Your account was blocked , please contact support.");

    req.user = {
      id,
      name,
      email,
      role,
    };

    next(); // must call next at the end
  });
};
