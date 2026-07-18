import type { PostWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";
import type { IPostQuery } from "../post/post.interface";

const getPremiumPost = async (query: IPostQuery) => {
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

  andConditions.push({
    isPremium: true,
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

export const premiumService = {
  getPremiumPost,
};
