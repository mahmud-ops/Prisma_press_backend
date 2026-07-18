import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { prisma } from "../lib/prisma";

export const premiumGuard = () => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id;

    const subscription = await prisma.subscription.findUnique({
      where: {
        userId: userId,
      },
    });

    if (!subscription) {
      throw new Error(
        "You're not subscribed. Please subscribe to access premium content.",
      );
    }

    if (subscription.status !== "ACTIVE") {
      throw new Error("Your subscription is not active.");
    }

    next();
  });
};
