import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { subscriptionService } from "./subscription.service";
import { sendResponse } from "../../utils/sendResponse";
import HttpStatus from "http-status";
import config from "../../config";
import { stripe } from "../../lib/stripe";

const createCheckoutSession = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    const paymentUrl = await subscriptionService.createCheckoutSession(userId);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Payment url generated successfully.",
      data: paymentUrl,
    });
  },
);

const handleWebhook = catchAsync(
  async (request: Request, response: Response, next: NextFunction) => {
    const endpointSecret = config.stripe_endpoint_secret;
    let event = request.body;
    const signature = request.headers["stripe-signature"];

    const result = await subscriptionService.handleWebhook(
      event,
      signature as string,
    );

    sendResponse(response, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Webhook triggered successfully",
      data: null,
    });
  },
);

const getSubscriptionStatus = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id;

    const result = await subscriptionService.getSubscriptionStatus(userId);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Subscription status retrieved successfully.",
      data: result,
    });
  },
);

export const subscriptionController = {
  createCheckoutSession,
  handleWebhook,
  getSubscriptionStatus,
};
