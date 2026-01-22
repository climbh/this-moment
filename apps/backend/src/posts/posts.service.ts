import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { validateThemeContent } from '@this-moment/ai-agent';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createPostDto: CreatePostDto) {
    const theme = await this.prisma.theme.findUnique({
      where: { id: createPostDto.themeId },
    });
    const { isValid, message } = await validateThemeContent(
      {
        title: theme?.title || '',
        subtitle: theme?.subtitle || '',
        description: theme?.description || '',
      },
      createPostDto.content!,
    );
    if (!isValid) {
      throw new ForbiddenException(message);
    }
    const { themeId, content, type, location, images } = createPostDto;
    return this.prisma.post.create({
      data: {
        content,
        type,
        location,
        user: {
          connect: { id: userId },
        },
        theme: {
          connect: { id: themeId },
        },
        images: {
          create: images?.map((img) => ({
            url: img.url,
            width: img.width,
            height: img.height,
          })),
        },
      },
      include: {
        images: true,
        user: {
          select: {
            id: true,
            username: true,
            nickname: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async findAll(
    themeId: string,
    page: number = 1,
    limit: number = 10,
    userId?: string,
  ) {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.post.findMany({
        where: { themeId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          images: true,
          user: {
            select: {
              id: true,
              username: true,
              nickname: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
          // 如果提供了 userId，检查是否点赞/收藏
          ...(userId && {
            likes: {
              where: { userId },
              select: { userId: true },
            },
            saves: {
              where: { userId },
              select: { userId: true },
            },
          }),
        },
      }),
      this.prisma.post.count({ where: { themeId } }),
    ]);

    // 处理 items，添加 isLiked 和 isSaved 字段
    const processedItems = items.map((item) => {
      const itemWithStatus = item as typeof item & {
        likes?: { userId: string }[];
        saves?: { userId: string }[];
      };

      const isLiked = userId ? (itemWithStatus.likes?.length ?? 0) > 0 : false;
      const isSaved = userId ? (itemWithStatus.saves?.length ?? 0) > 0 : false;

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { likes, saves, ...rest } = itemWithStatus;
      return {
        ...rest,
        isLiked,
        isSaved,
      };
    });

    return {
      items: processedItems,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId?: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        images: true,
        user: {
          select: {
            id: true,
            username: true,
            nickname: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        // 获取最近的 10 个点赞头像
        likes: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: {
            user: {
              select: {
                id: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    if (!post) return null;

    let isLiked = false;
    let isSaved = false;

    // 独立查询 isLiked 和 isSaved 状态，避免与 recent likes 冲突
    if (userId) {
      const [likeCheck, saveCheck] = await Promise.all([
        this.prisma.like.findUnique({
          where: { userId_postId: { userId, postId: id } },
        }),
        this.prisma.savedPost.findUnique({
          where: { userId_postId: { userId, postId: id } },
        }),
      ]);
      isLiked = !!likeCheck;
      isSaved = !!saveCheck;
    }

    type PostWithRecentLikes = typeof post & {
      likes: {
        user: {
          id: string;
          username: string;
          avatarUrl: string | null;
        };
      }[];
    };

    const postWithLikes = post as PostWithRecentLikes;
    const recentLikes = postWithLikes.likes.map((l) => l.user);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { likes, ...rest } = postWithLikes;

    return {
      ...rest,
      recentLikes, // 包含用户头像信息的列表
      isLiked,
      isSaved,
    };
  }

  async toggleLike(userId: string, postId: string) {
    const existingLike = await this.prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (existingLike) {
      await this.prisma.like.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });
      return { liked: false };
    } else {
      await this.prisma.like.create({
        data: {
          userId,
          postId,
        },
      });
      return { liked: true };
    }
  }

  async toggleSave(userId: string, postId: string) {
    const existingSave = await this.prisma.savedPost.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (existingSave) {
      await this.prisma.savedPost.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });
      return { saved: false };
    } else {
      await this.prisma.savedPost.create({
        data: {
          userId,
          postId,
        },
      });
      return { saved: true };
    }
  }

  async createComment(
    userId: string,
    postId: string,
    content: string,
    parentId?: string,
  ) {
    return this.prisma.comment.create({
      data: {
        content,
        userId,
        postId,
        parentId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            nickname: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async getComments(postId: string) {
    return this.prisma.comment.findMany({
      where: {
        postId,
        parentId: null, // 只获取顶级评论
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            nickname: true,
            avatarUrl: true,
          },
        },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                nickname: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });
  }

  async getSavedPosts(
    userId: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
  ) {
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (search) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      where.post = {
        OR: [
          { content: { contains: search } },
          { user: { nickname: { contains: search } } },
          { user: { username: { contains: search } } },
          { theme: { title: { contains: search } } },
          { theme: { date: { contains: search } } },
        ],
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.savedPost.findMany({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          post: {
            include: {
              images: true,
              user: {
                select: {
                  id: true,
                  username: true,
                  nickname: true,
                  avatarUrl: true,
                },
              },
              _count: {
                select: {
                  likes: true,
                  comments: true,
                },
              },
              likes: {
                where: { userId },
                select: { userId: true },
              },
              theme: {
                select: {
                  id: true,
                  title: true,
                },
              },
            },
          },
        },
      }),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      this.prisma.savedPost.count({ where }),
    ]);

    const processedItems = items.map((item) => {
      const postWithStatus = item.post as typeof item.post & {
        likes: { userId: string }[];
        theme?: { id: string; title: string };
      };

      const isLiked = postWithStatus.likes.length > 0;

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { likes, ...rest } = postWithStatus;

      return {
        ...rest,
        isLiked,
        isSaved: true,
        savedAt: item.createdAt,
        theme: postWithStatus.theme,
      };
    });

    return {
      items: processedItems,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getMyPostDates(userId: string) {
    const posts = await this.prisma.post.findMany({
      where: { userId },
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    const dates: Record<number, number[]> = {};

    posts.forEach((post) => {
      const date = new Date(post.createdAt);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      if (!dates[year]) {
        dates[year] = [];
      }

      if (!dates[year].includes(month)) {
        dates[year].push(month);
      }
    });

    // Sort months for each year
    Object.keys(dates).forEach((year) => {
      dates[Number(year)].sort((a, b) => a - b);
    });

    return dates;
  }

  async getMyPosts(
    userId: string,
    page: number = 1,
    limit: number = 10,
    year?: number,
    month?: number,
  ) {
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (
      year !== undefined &&
      month !== undefined &&
      !isNaN(year) &&
      !isNaN(month)
    ) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59, 999);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    } else if (year !== undefined && !isNaN(year)) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 12, 0, 23, 59, 59, 999);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.post.findMany({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          images: true,
          user: {
            select: {
              id: true,
              username: true,
              nickname: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
          likes: {
            where: { userId },
            select: { userId: true },
          },
          saves: {
            where: { userId },
            select: { userId: true },
          },
          theme: {
            select: {
              id: true,
              title: true,
              date: true,
            },
          },
        },
      }),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      this.prisma.post.count({ where }),
    ]);

    const processedItems = items.map((item) => {
      const itemWithStatus = item as typeof item & {
        likes: { userId: string }[];
        saves: { userId: string }[];
      };

      const isLiked = itemWithStatus.likes.length > 0;
      const isSaved = itemWithStatus.saves.length > 0;

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { likes, saves, ...rest } = itemWithStatus;
      return {
        ...rest,
        isLiked,
        isSaved,
      };
    });

    return {
      items: processedItems,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async deleteComment(userId: string, commentId: string) {
    // Check ownership
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.prisma.comment.delete({
      where: { id: commentId },
    });

    return { success: true };
  }
}
