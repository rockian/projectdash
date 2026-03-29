import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validation";
import * as commentService from "../services/comment.service";
import { z } from "zod";

const router = Router();

const createCommentSchema = z.object({
  content: z.string().min(1).max(2000),
  taskId: z.string().cuid(),
});

router.use(authMiddleware);

router.post(
  "/",
  validate(createCommentSchema),
  async (req: AuthRequest, res) => {
    const userId = req.userId!;
    const input = req.body;

    const comment = await commentService.createComment(input, userId);
    res.status(201).json({ data: comment });
  },
);

router.get("/task/:taskId", async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
  const { taskId } = req.params;

  const result = await commentService.getCommentsByTask(taskId, {
    page,
    limit,
  });

  res.json({
    data: result.comments,
    meta: { total: result.total, page: result.page },
  });
});

router.delete("/:id", async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const comment = await commentService.deleteComment(id, userId);
  if (!comment) {
    return res.status(404).json({
      error: { code: "COMMENT_NOT_FOUND", message: "Comment not found" },
    });
  }

  res.json({ data: { success: true } });
});

export { router as commentsRouter };
