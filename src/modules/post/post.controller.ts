import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { postService } from "./post.service";
import { sendResponse } from "../../utils/sendResponse";
import HttpStatus from "http-status";

const createPost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const id = req.user?.id;

    const payload = req.body;

    const result = await postService.createPostIntoDB(payload, id);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.CREATED,
      message: "Post created successfully",
      data: result,
    });
  },
);

const getAllPost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = await postService.getAllPostFromDB();

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Fetched all post successfully.",
      data: result,
    });
  },
);

const getPostStat = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = postService.getPostStatFromDB();
  },
);

const getMyPost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const id = req.user?.id;

    const result = await postService.getMyPostFromDB(id);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Posts retrieved successfully.",
      data: result,
    });
  },
);

const getSinglePost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { postId } = req.params;

    console.log(req.body);

    const result = await postService.getSinglePostFromDB(postId as string);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Retrieved post successfully.",
      data: result,
    });
  },
);

const updatePost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = postService.updatePostIntoDB();
  },
);

const deletePost = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = postService.deletePostFromDB();
  },
);

export const postController = {
  createPost,
  getAllPost,
  getPostStat,
  getMyPost,
  getSinglePost,
  updatePost,
  deletePost,
};
