import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { postService } from "./post.service";

const createPost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = postService.createPostIntoDB();
  },
);

const getAllPost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = postService.getAllPostFromDB();
  },
);

const getPostStat = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = postService.getPostStatFromDB();
  },
);

const getMyPost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = postService.getMyPostFromDB();
  },
);

export const postController = {
  createPost,
  getAllPost,
  getPostStat,
  getMyPost,
};
