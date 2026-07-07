import { prisma } from "../../lib/prisma";
import type {
  ICommentModeratePayload,
  ICreateCommentPayload,
  IUpdateCommentPayload,
} from "./comment.interface";

const getCommentsByAuthorFromDB = async (authorId: string) => {
  await prisma.user.findFirstOrThrow({
    where: {
      id: authorId,
    },
  });

  const comments = await prisma.comment.findMany({
    where: {
      authorId: authorId,
    },
  });

  return comments;
};

const getSingleCommentFromDB = async (commentId: string) => {
  const result = await prisma.comment.findUniqueOrThrow({
    where: {
      id: commentId,
    },
  });

  return result;
};

const createCommentIntoDB = async (
  payload: ICreateCommentPayload,
  authorId: string,
) => {
  await prisma.post.findUniqueOrThrow({
    where: {
      id: payload.postId,
    },
  });

  const comment = await prisma.comment.create({
    data: {
      ...payload,
      authorId,
    },
  });

  return comment;
};

const updateCommentIntoDB = async (
  payload: IUpdateCommentPayload,
  commentId: string,
  authorId: string,
  isAdmin: boolean,
) => {
  const comment = await prisma.comment.findUniqueOrThrow({
    where: {
      id: commentId,
    },
  });

  if (!isAdmin && comment.authorId !== authorId) throw new Error("Forbidden");

  const updatedComment = await prisma.comment.update({
    where: {
      id: commentId,
    },
    data: payload,
  });

  return updatedComment;
};

const deleteCommentFromDB = async (
  commentId: string,
  authorId: string,
  isAdmin: boolean,
) => {
  const comment = await prisma.comment.findUniqueOrThrow({
    where: {
      id: commentId,
    },
  });

  if (!isAdmin && comment.authorId !== authorId) throw new Error("Forbidden");

  await prisma.comment.delete({
    where: {
      id: commentId,
    },
  });
};

const moderateCommentIntoDB = async (
  isAdmin: boolean,
  commentId: string,
  payload: ICommentModeratePayload,
) => {
  if (!isAdmin)
    throw new Error("Forbidden, only admin can access this resource");

  const updatedComment = await prisma.comment.update({
    where: {
      id: commentId,
    },
    data: payload,
  });

  return updatedComment;
};

export const commentService = {
  getCommentsByAuthorFromDB,
  getSingleCommentFromDB,
  createCommentIntoDB,
  updateCommentIntoDB,
  deleteCommentFromDB,
  moderateCommentIntoDB,
};
