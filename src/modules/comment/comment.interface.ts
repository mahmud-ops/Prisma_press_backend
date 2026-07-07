import type { CommentStatus } from "../../../generated/prisma/enums";

export interface ICreateCommentPayload {
  content: string;
  postId: string;
}

export interface IUpdateCommentPayload {
  content: string;
}

export interface ICommentModeratePayload {
  status: CommentStatus;
}
