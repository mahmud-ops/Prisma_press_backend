import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { auth } from "../../middlewares/auth";
import { Role } from "../../../generated/prisma/enums";
import { premiumController } from "./premium.controller";
import { catchAsync } from "../../utils/catchAsync";
import { prisma } from "../../lib/prisma";
import { premiumGuard } from "../../middlewares/premiumGuard";

const router = Router();

router.get(
  "/",
  auth(Role.ADMIN, Role.AUTHOR, Role.USER),
  premiumGuard(),
  premiumController.getPremiumPost,
);

export const premiumRouter = router;
