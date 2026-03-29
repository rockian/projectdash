import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { validate } from "../middleware/validation";
import * as taskService from "../services/task.service";
import { z } from "zod";

const router = Router();

const createTaskSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  projectId: z.string().cuid(),
  assigneeId: z.string().cuid().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().optional(),
  status: z.enum(["backlog", "in_progress", "review", "done"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  assigneeId: z.string().cuid().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
});

router.use(authMiddleware);

router.post("/", validate(createTaskSchema), async (req, res) => {
  const input = req.body;
  const task = await taskService.createTask(input);
  res.status(201).json({ data: task });
});

router.get("/", async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
  const assigneeId = req.query.assigneeId as string;
  const projectId = req.query.projectId as string;

  const result = await taskService.getTasks({
    page,
    limit,
    assigneeId,
    projectId,
  });

  res.json({
    data: result.tasks,
    meta: { total: result.total, page: result.page },
  });
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const task = await taskService.getTaskById(id);

  if (!task) {
    return res
      .status(404)
      .json({ error: { code: "TASK_NOT_FOUND", message: "Task not found" } });
  }

  res.json({ data: task });
});

router.patch("/:id", validate(updateTaskSchema), async (req, res) => {
  const { id } = req.params;
  const input = req.body;

  const task = await taskService.updateTask(id, input);
  if (!task) {
    return res
      .status(404)
      .json({ error: { code: "TASK_NOT_FOUND", message: "Task not found" } });
  }

  res.json({ data: task });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  const task = await taskService.deleteTask(id);
  if (!task) {
    return res
      .status(404)
      .json({ error: { code: "TASK_NOT_FOUND", message: "Task not found" } });
  }

  res.json({ data: { success: true } });
});

export { router as tasksRouter };
