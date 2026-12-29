import { Router } from "express";

import {
    createReport,
    getAllReports,
    updateReportStatus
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

// Admin: Update report status
router.patch(
    "/:reportId/status",
    verifyJWT,
    authorizeRoles("admin"),
    updateReportStatus
);

export default router;