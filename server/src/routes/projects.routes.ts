import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validation";
import * as projectService from "../services/project.service";
import { z } from "zod";

const router = Router();

const createProjectSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
});

const updateProjectSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  status: z.enum(["active", "archived"]).optional(),
});

router.use(authMiddleware);

router.post(
  "/",
  validate(createProjectSchema),
  async (req: AuthRequest, res) => {
    const input = req.body;
    const userId = req.userId!;

    const project = await projectService.createProject({
      ...input,
      ownerId: userId,
    });

    res.status(201).json({ data: project });
  },
);

router.get("/", async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const result = await projectService.getProjects(userId, { page, limit });

  res.json({
    data: result.projects,
    meta: { total: result.total, page: result.page },
  });
});

router.get("/:id", async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const project = await projectService.getProjectById(id, userId);
  if (!project) {
    return res.status(404).json({
      error: { code: "PROJECT_NOT_FOUND", message: "Project not found" },
    });
  }

  res.json({ data: project });
});

router.patch(
  "/:id",
  validate(updateProjectSchema),
  async (req: AuthRequest, res) => {
    const userId = req.userId!;
    const { id } = req.params;
    const input = req.body;

    const project = await projectService.updateProject(id, userId, input);
    if (!project) {
      return res.status(404).json({
        error: { code: "PROJECT_NOT_FOUND", message: "Project not found" },
      });
    }

    res.json({ data: project });
  },
);

router.delete("/:id", async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const project = await projectService.deleteProject(id, userId);
  if (!project) {
    return res.status(404).json({
      error: { code: "PROJECT_NOT_FOUND", message: "Project not found" },
    });
  }

  res.json({ data: { success: true } });
});

export { router as projectsRouter };
