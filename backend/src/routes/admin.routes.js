import { Router } from "express";

import { getDashboardStats } from "../controllers/admin.controller.js";

import {
    verifyJWT,
    authorizeRoles
} from "../middlewares/auth.middleware.js";

const router = Router();

// Admin dashboard statistics
router.get(
    "/dashboard",
    verifyJWT,
    authorizeRoles("admin"),
    getDashboardStats
);

export default router;