// ---- function definitions -----

import type Stripe from "stripe";
import { stripe } from "../../lib/stripe";
import { prisma } from "../../lib/prisma";
import { SubscriptionStatus } from "../../../generated/prisma/enums";

export const handleCheckoutSessionCompleted = async (
  session: Stripe.Checkout.Session,
) => {
  const userId = session.metadata?.userId as string;
  const stripeCustomerId = session.customer as string;
  const stripeSubscriptionId = session.subscription as string;

  const stripeSubscription =
    await stripe.subscriptions.retrieve(stripeSubscriptionId);

  const currentPeriodEnd = getCurrentPeriodEnd(stripeSubscription);

  await prisma.subscription.upsert({
    create: {
      // ... data to create a Subscription
      userId,
      stripeCustomerId,
      stripeSubscriptionId,
      status: "ACTIVE",
      currentPeriodEnd,
    },
    update: {
      // ... in case it already exists, update
      stripeCustomerId,
      stripeSubscriptionId,
      status: "ACTIVE",
      currentPeriodEnd,
    },
    where: {
      // ... the filter for the Subscription we want to update
      userId,
    },
  });
};

export const getCurrentPeriodEnd = (payload: Stripe.Subscription) => {
  const currentPeriodEndInMs = payload.items.data[0]?.current_period_end!;
  return new Date(currentPeriodEndInMs * 1000);
};

export const handleSubscriptionChange = async (payload: Stripe.Subscription) => {
  const stripeSubscriptionId = payload.id;
  const status =
    payload.status === "active"
      ? SubscriptionStatus.ACTIVE
      : payload.status === "trialing"
        ? SubscriptionStatus.ACTIVE
        : payload.status === "canceled"
          ? SubscriptionStatus.CANCELLED
          : SubscriptionStatus.EXPIRED;

  const currentPeriodEnd = getCurrentPeriodEnd(payload);

  const subscriptionExist = await prisma.subscription.findUnique({
    where: {
      stripeSubscriptionId,
    },
  });

  if (!subscriptionExist) {
    console.log(
      `webhook: no subscription found for subscriber id: ${stripeSubscriptionId}`,
    );
    return;
  }

  await prisma.subscription.update({
    where: {
      stripeSubscriptionId,
    },
    data: {
      status,
      currentPeriodEnd,
    },
  });
};
