import { CommentStatus, PostStatus } from "../../../generated/prisma/enums";
import type { PostWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";
import type { ICreatePostPayload, IPostQuery, IUpdatedPostPayload } from "./post.interface";

const createPostIntoDB = async (
  payload: ICreatePostPayload,
  userId: string,
) => {
  const user = await prisma.user.findUniqueOrThrow({
    where: {
      id: userId,
    },
    include: {
      subscription: true,
    },
  });

  if (payload.isPremium == false && user.subscription?.status !== "ACTIVE") {
    throw new Error(
      "You are not a premium user, so you cannot create a premium content.",
    );
  }

  const result = await prisma.post.create({
    data: {
      ...payload,
      authorId: userId,
    },
  });

  return result;
};



const getAllPostFromDB = async (query: IPostQuery) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const sortBy = query.sortBy ? query.sortBy : "createdAt";
  const sortOrder = query.sortOrder ? query.sortOrder : "desc";

  const tags = query.tags ? JSON.parse(query.tags as string) : null;
  const tagsArray = Array.isArray(tags) ? tags : [];

  const andConditions: PostWhereInput[] = [];

  if (query.title) {
    andConditions.push({
      title: query.title,
    });
  }

  if (query.tags) {
    andConditions.push({
      tags: {
        hasSome: tagsArray,
      },
    });
  }

  if (query.searchTerm) {
    andConditions.push({
      OR: [
        {
          title: {
            contains: query.searchTerm,
            mode: "insensitive",
          },
        },
        {
          content: {
            contains: query.searchTerm,
            mode: "insensitive",
          },
        },
      ],
    });
  }

  // don't show premium posts to normal users
  andConditions.push({
    isPremium: false,
  });

  const posts = await prisma.post.findMany({
    skip: (page - 1) * limit, // fixed
    take: limit,
    // where: {

    where: {
      AND: andConditions,
    },
    include: {
      author: {
        omit: {
          password: true,
        },
      },
      comments: true,
    },
    orderBy: [
      {
        [sortBy]: sortOrder,
      },
    ],
  });

  const totalPosts = await prisma.post.count({
    where: {
      AND: andConditions,
    },
  });

  return {
    data: posts,
    meta: {
      page: page,
      limit: limit,
      total: totalPosts,
      totalPages: Math.ceil(totalPosts / limit),
    },
  };
};

const getPostStatFromDB = async () => {
  const PostStats = await prisma.$transaction(async (tx) => {
    const [
      totalPosts,
      totalDraftPosts,
      totalArchivedPosts,
      totalPublishedPosts,
      totalComments,
      totalAprovedComments,
      totalRejectedComments,
      totalPostViewsAggregate,
    ] = await Promise.all([
      await tx.post.count(),
      await tx.post.count({
        where: {
          status: PostStatus.DRAFT,
        },
      }),
      await tx.post.count({
        where: {
          status: PostStatus.ARCHIVED,
        },
      }),
      await tx.post.count({
        where: {
          status: PostStatus.PUBLISHED,
        },
      }),
      await tx.comment.count(),
      await tx.comment.count({
        where: {
          status: CommentStatus.APPROVED,
        },
      }),
      await tx.comment.count({
        where: {
          status: CommentStatus.REJECTED,
        },
      }),
      await tx.post.aggregate({
        _sum: {
          views: true,
        },
      }),
    ]);

    const totalViews = totalPostViewsAggregate._sum.views;

    return {
      totalPosts,
      totalDraftPosts,
      totalArchivedPosts,
      totalPublishedPosts,
      totalComments,
      totalAprovedComments,
      totalRejectedComments,
      totalViews,
    };
  });

  return PostStats;
};

const getMyPostFromDB = async (id: string) => {
  const posts = await prisma.post.findMany({
    where: {
      authorId: id,
    },
    orderBy: {
      createdAt: "desc", // latest first
    },
    include: {
      comments: {
        include: {
          author: {
            omit: {
              password: true,
            },
          },
        },
      },
      _count: {
        select: {
          comments: true,
        },
      },
    },
  });

  return posts;
};

const getSinglePostFromDB = async (postId: string) => {
  const transactionResult = await prisma.$transaction(async (tx) => {
    await tx.post.update({
      where: {
        id: postId,
      },
      data: {
        views: {
          increment: 1,
        },
      },
    });

    const post = await tx.post.findUniqueOrThrow({
      where: {
        id: postId,
        isPremium: false,
      },
      include: {
        comments: {
          where: {
            status: CommentStatus.APPROVED,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    return post; // transactionResult will receive this
  });

  return transactionResult;
};

const updatePostIntoDB = async (
  postId: string,
  payload: IUpdatedPostPayload,
  authorId: string,
  isAdmin: boolean,
) => {
  // check if the post is accessible
  const post = await prisma.post.findUniqueOrThrow({
    where: {
      id: postId,
    },
  });

  if (!isAdmin && post.authorId !== authorId)
    throw new Error("You are not the owner of this post.");

  // Update post
  const updatedPost = await prisma.post.update({
    where: {
      id: postId,
    },
    data: payload,
    include: {
      author: {
        omit: {
          password: true,
        },
      },
      comments: true,
    },
  });

  return updatedPost;
};

const deletePostFromDB = async (
  postId: string,
  authorId: string,
  isAdmin: boolean,
) => {
  // check if the post is accessible
  const post = await prisma.post.findUniqueOrThrow({
    where: {
      id: postId,
    },
  });

  if (!isAdmin && post.authorId !== authorId)
    throw new Error("You are not the owner of this post.");

  await prisma.post.delete({
    where: {
      id: postId,
    },
  });
};

export const postService = {
  createPostIntoDB,
  getAllPostFromDB,
  getPostStatFromDB,
  getMyPostFromDB,
  getSinglePostFromDB,
  updatePostIntoDB,
  deletePostFromDB,
};
