import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Application } from "express";
import { globalErrorHandler } from "./middlewares/globalErrHandler";
import { notFound } from "./middlewares/notFound";
import { authRouter } from "./modules/auth/auth.route";
import { commentRouter } from "./modules/comment/comment.route";
import { postRouter } from "./modules/post/post.route";
import { premiumRouter } from "./modules/premium/premium.route";
import { subscriptionController } from "./modules/subscription/subscription.controller";
import { subscriptionRouter } from "./modules/subscription/subscription.route";
import { userRouter } from "./modules/user/user.route";

const app: Application = express();

// frontend url
app.use(
  cors({
    credentials: true,
  }),
);

// must use before other global middlewares
// Add in src/app.ts (modify the route registration)
app.post(
  "/api/subscription/webhook",
  express.raw({ type: "application/json" }), // RAW BODY PARSER
  subscriptionController.handleWebhook,
);
// predefined middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// routes
app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/posts", postRouter);
app.use("/api/comments", commentRouter);
app.use("/api/subscription", subscriptionRouter);
app.use("/api/subscription", subscriptionRouter);
app.use("/api/premium", premiumRouter);

// error handlers
app.use(notFound);
app.use(globalErrorHandler);

export default app;
