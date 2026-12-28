import { Router } from "express";
import { createReport } from "../controllers/report.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Report a post
router.post("/:postId", verifyJWT, createReport);

export default router;