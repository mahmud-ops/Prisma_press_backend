import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { commentService } from "./comment.service";

const getCommentsByAuthor = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = commentService.getCommentsByAuthorFromDB();
  },
);

const getSingleComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = commentService.getSingleCommentFromDB();
  },
);

const createComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = commentService.createCommentIntoDB();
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