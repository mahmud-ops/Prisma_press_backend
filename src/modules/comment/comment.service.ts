import { error } from "node:console";
import { Role } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import type {
  ICreateCommentPayload,
  IUpdateCommentPayload,
} from "./comment.interface";
import type { User } from "../../../generated/prisma/browser";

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
  isAdmin: boolean
) => {
  const comment = await prisma.comment.findUniqueOrThrow({
    where: {
      id: commentId,
    },
  });

  if (!isAdmin && comment.authorId !== authorId)
    throw new Error("Forbidden");

  const updatedComment = await prisma.comment.update({
    where: {
      id: commentId,
    },
    data: payload,
  });

  return updatedComment;
};

const deleteCommentFromDB = () => {};
const moderateCommentIntoDB = () => {};

export const commentService = {
  getCommentsByAuthorFromDB,
  getSingleCommentFromDB,
  createCommentIntoDB,
  updateCommentIntoDB,
  deleteCommentFromDB,
  moderateCommentIntoDB,
};
