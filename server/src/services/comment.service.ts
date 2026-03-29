import prisma from "../prisma/index";
import { CreateCommentInput, PaginationParams } from "shared";

export async function createComment(input: CreateCommentInput, userId: string) {
  return prisma.comment.create({
    data: {
      content: input.content,
      taskId: input.taskId,
      authorId: userId,
    },
  });
}

export async function getCommentsByTask(
  taskId: string,
  params: PaginationParams,
) {
  const page = params.page || 1;
  const limit = Math.min(params.limit || 20, 100);
  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where: { taskId },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { author: true },
    }),
    prisma.comment.count({ where: { taskId } }),
  ]);

  return { comments, total, page, limit };
}

export async function getCommentById(id: string) {
  return prisma.comment.findFirst({
    where: { id },
    include: { author: true },
  });
}

export async function deleteComment(id: string, userId: string) {
  const comment = await getCommentById(id);
  if (!comment || comment.authorId !== userId) return null;

  return prisma.comment.delete({ where: { id } });
}
