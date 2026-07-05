import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { commentService } from "./comment.service";
import { sendResponse } from "../../utils/sendResponse";
import HttpStatus from "http-status";

const getCommentsByAuthor = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { authorId } = req.params;

    if (!authorId || Array.isArray(authorId)) {
      throw new Error("Invalid authorId");
    }

    const result = await commentService.getCommentsByAuthorFromDB(authorId);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Comment retrieved successfully.",
      data: result,
    });
  },
);

const getSingleComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = commentService.getSingleCommentFromDB();
  },
);

const createComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const payload = req.body;
    const authorId = req.user?.id;

    const result = await commentService.createCommentIntoDB(payload, authorId);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.CREATED,
      message: "Comment created successfull.",
      data: result,
    });
  },
);

const updateComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = commentService.updateCommentIntoDB();
  },
);

const deleteComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = commentService.deleteCommentFromDB();
  },
);

const moderateComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = commentService.moderateCommentIntoDB();
  },
);

export const commentController = {
  getCommentsByAuthor,
  getSingleComment,
  createComment,
  updateComment,
  deleteComment,
  moderateComment,
};
