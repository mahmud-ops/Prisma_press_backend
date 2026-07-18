import type Stripe from "stripe";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { stripe } from "../../lib/stripe";
import { SubscriptionStatus } from "../../../generated/prisma/enums";
import {
  getCurrentPeriodEnd,
  handleCheckoutSessionCompleted,
  handleSubscriptionChange,
} from "./subscription.utils";

const createCheckoutSession = async (userId: string) => {
  const transactionResult = await prisma.$transaction(async (tx) => {
    // check if user exists
    const user = await tx.user.findUniqueOrThrow({
      where: {
        id: userId,
      },
      include: {
        subscription: true,
      },
    });

    // Now we can get a customer id
    let stripeCustomerId = user.subscription?.stripeCustomerId;

    // check if the user is an old subscriber
    if (!stripeCustomerId) {
      // new subscriber
      const customer = await stripe.customers.create({
        name: user.name,
        email: user.email,
        metadata: {
          userId: user.id,
        },
      });

      stripeCustomerId = customer.id;
    }

    // get payment url
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: config.stripe_price_id,
          quantity: 1,
        },
      ],
      mode: "subscription",
      customer: stripeCustomerId,
      payment_method_types: ["card"],
      success_url: `${config.app_url}/premium?success=true`, // frontend
      cancel_url: `${config.app_url}/premium?success=false`, // frontend
      metadata: {
        userId: user.id,
      },
    });

    return session.url;
  });

  return {
    paymentUrl: transactionResult,
  };
};

const handleWebhook = async (payload: Buffer, signature: string) => {
  const endpointSecret = config.stripe_endpoint_secret;

  const event = stripe.webhooks.constructEvent(
    payload,
    signature,
    endpointSecret,
  );


  // Handle the event (modified according to my project)
  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutSessionCompleted(event.data.object);
      break;
    case "customer.subscription.updated":
      await handleSubscriptionChange(event.data.object);
      break;
    case "customer.subscription.deleted":
      await handleSubscriptionChange(event.data.object);
      break;
    default:
      console.log(`Unhandled event type ${event.type}.`);
  }
};

const getSubscriptionStatus = async (userId: string) => {
  // 1. Check if sub exists in the DB
  const subscription = await prisma.subscription.findFirstOrThrow({
    where: {
      userId: userId,
    },
  });

  // 2. Check if the sub is active (status, expiration date)
  const isActive =
    subscription.status === "ACTIVE" &&
    subscription.currentPeriodEnd &&
    new Date(subscription.currentPeriodEnd) > new Date();

  // 3. Return desired data
  return {
    status: subscription.status,
    isSubscribed: isActive,
    getCurrentPeriodEnd: subscription.currentPeriodEnd,
  };
};

export const subscriptionService = {
  createCheckoutSession,
  handleWebhook,
  getSubscriptionStatus,
};
