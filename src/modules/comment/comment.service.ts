import { prisma } from "../../lib/prisma";
import type { ICreateCommentPayload } from "./comment.interface";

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

  return comments
};
const getSingleCommentFromDB = () => {};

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

const updateCommentIntoDB = () => {};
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
