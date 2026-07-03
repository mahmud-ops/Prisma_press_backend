import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Application } from "express";
import config from "./config";
import { prisma } from "./lib/prisma";
import { authRouter } from "./modules/auth/auth.route";
import { userRouter } from "./modules/user/user.route";
import { postRouter } from "./modules/post/post.route";

import { commentRouter } from "./modules/comment/comment.route";

const app: Application = express();

app.use(
  cors({
    origin: config.app_url,
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/posts", postRouter);
app.use("/api/comments", commentRouter);

app.get("/", async (req, res) => {
  res.send("Getting all users");

  const user = await prisma.user.findMany();
  console.log(user);
});

export default app;
