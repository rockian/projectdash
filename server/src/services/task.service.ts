import prisma from "../prisma/index";
import { CreateTaskInput, UpdateTaskInput, PaginationParams } from "shared";

export async function createTask(input: CreateTaskInput) {
  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description,
      priority: (input.priority || "medium") as any,
      projectId: input.projectId,
      assigneeId: input.assigneeId,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
    },
  });
}

export async function getTasks(
  params: PaginationParams & { assigneeId?: string; projectId?: string },
) {
  const page = params.page || 1;
  const limit = Math.min(params.limit || 20, 100);
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = { deletedAt: null };
  if (params.assigneeId) where.assigneeId = params.assigneeId;
  if (params.projectId) where.projectId = params.projectId;

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.task.count({ where }),
  ]);

  return { tasks, total, page, limit };
}

export async function getTaskById(id: string) {
  return prisma.task.findFirst({
    where: { id, deletedAt: null },
  });
}

export async function updateTask(id: string, input: UpdateTaskInput) {
  const task = await getTaskById(id);
  if (!task) return null;

  return prisma.task.update({
    where: { id },
    data: {
      title: input.title,
      description: input.description,
      status: input.status as any,
      priority: input.priority as any,
      assigneeId: input.assigneeId === null ? undefined : input.assigneeId,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
    },
  });
}

export async function deleteTask(id: string) {
  const task = await getTaskById(id);
  if (!task) return null;

  return prisma.task.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}
