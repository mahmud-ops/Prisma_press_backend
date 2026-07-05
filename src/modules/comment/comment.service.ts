import { prisma } from "../../lib/prisma";
import type { ICreateCommentPayload } from "./comment.interface";

const getCommentsByAuthorFromDB = () => {};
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
