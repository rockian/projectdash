import prisma from "../prisma/index";
import {
  CreateProjectInput,
  UpdateProjectInput,
  PaginationParams,
} from "shared";

export async function createProject(
  input: CreateProjectInput & { ownerId: string },
) {
  return prisma.project.create({
    data: {
      name: input.name,
      description: input.description,
      ownerId: input.ownerId,
    },
  });
}

export async function getProjects(userId: string, params: PaginationParams) {
  const page = params.page || 1;
  const limit = Math.min(params.limit || 20, 100);
  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId, deletedAt: null },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.count({ where: { ownerId: userId, deletedAt: null } }),
  ]);

  return { projects, total, page, limit };
}

export async function getProjectTasks(
  projectId: string,
  userId: string,
  params: PaginationParams,
) {
  const project = await getProjectById(projectId, userId);
  if (!project) return null;

  const page = params.page || 1;
  const limit = Math.min(params.limit || 20, 100);
  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where: { projectId, deletedAt: null },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.task.count({ where: { projectId, deletedAt: null } }),
  ]);

  return { tasks, total, page, limit };
}

export async function getProjectById(id: string, userId: string) {
  return prisma.project.findFirst({
    where: { id, ownerId: userId, deletedAt: null },
  });
}

export async function updateProject(
  id: string,
  userId: string,
  input: UpdateProjectInput,
) {
  const project = await getProjectById(id, userId);
  if (!project) return null;

  return prisma.project.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description,
      status: input.status as any,
    },
  });
}

export async function deleteProject(id: string, userId: string) {
  const project = await getProjectById(id, userId);
  if (!project) return null;

  return prisma.project.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}
