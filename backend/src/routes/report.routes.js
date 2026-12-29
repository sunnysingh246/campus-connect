import { Router } from "express";

import {
    createReport,
    getAllReports
} from "../controllers/report.controller.js";

import {
    verifyJWT,
    authorizeRoles
} from "../middlewares/auth.middleware.js";

const router = Router();

// Report a post
router.post("/:postId", verifyJWT, createReport);

// Admin: Get all reported posts
router.get(
    "/",
    verifyJWT,
    authorizeRoles("admin"),
    getAllReports
);

export default router;