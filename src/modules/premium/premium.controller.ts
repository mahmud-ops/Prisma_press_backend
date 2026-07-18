import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import HttpStatus from "http-status";
import { premiumService } from "./premium.service";

const getPremiumPost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const query = req.query;

    const result = await premiumService.getPremiumPost(query);

    console.log(result);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Retrieved premium posts successfully.",
      data: result.data,
      meta: result.meta,
    });
  },
);

export const premiumController = {
  getPremiumPost,
};
