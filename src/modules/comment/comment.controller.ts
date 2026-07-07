import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { commentService } from "./comment.service";
import { sendResponse } from "../../utils/sendResponse";
import HttpStatus from "http-status";
import { Role } from "../../../generated/prisma/enums";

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
    const { commentId } = req.params;

    if (!commentId || Array.isArray(commentId))
      throw new Error("Invalid commentId");

    const result = await commentService.getSingleCommentFromDB(commentId);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Comment retrieved successfully.",
      data: result,
    });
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
    const payload = req.body;
    const { commentId } = req.params;
    const authorId = req.user?.id;
    const isAdmin = req.user?.role === Role.ADMIN ? true : false;

    if (!commentId || Array.isArray(commentId))
      throw new Error("Invalid commentId");

    const result = await commentService.updateCommentIntoDB(
      payload,
      commentId,
      authorId,
      isAdmin,
    );

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Comment updated successfully",
      data: result,
    });
  },
);

const deleteComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { commentId } = req.params;
    const authorId = req.user?.id;
    const isAdmin = req.user?.role == Role.ADMIN ? true : false;

    if (!commentId || Array.isArray(commentId))
      throw new Error("invalid comment id");

    await commentService.deleteCommentFromDB(commentId, authorId, isAdmin);

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Comment deleted successfully",
      data: null,
    });
  },
);

const moderateComment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const payload = req.body;
    const { commentId } = req.params;
    const isAdmin = req.user?.role == Role.ADMIN ? true : false;

    if (!commentId || Array.isArray(commentId))
      throw new Error("invalid comment id");

    const result = await commentService.moderateCommentIntoDB(
      isAdmin,
      commentId,
      payload,
    );

    sendResponse(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: "Comment moderated successfully",
      data: result,
    });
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
