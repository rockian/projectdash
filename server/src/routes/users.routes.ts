import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import * as userService from "../services/user.service";

const router = Router();

router.use(authMiddleware);

router.get("/me", async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const user = await userService.getUserById(userId);

  if (!user) {
    return res
      .status(404)
      .json({ error: { code: "USER_NOT_FOUND", message: "User not found" } });
  }

  res.json({ data: user });
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const user = await userService.getUserById(id);

  if (!user) {
    return res
      .status(404)
      .json({ error: { code: "USER_NOT_FOUND", message: "User not found" } });
  }

  res.json({ data: user });
});

export { router as usersRouter };
