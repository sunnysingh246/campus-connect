import { Router } from "express";

import {
    getDashboardStats,
    getAllUsers,
    updateUserRole
} from "../controllers/admin.controller.js";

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

// Admin: Get all users
router.get(
    "/users",
    verifyJWT,
    authorizeRoles("admin"),
    getAllUsers
);

// Admin: Update user role
router.patch(
    "/users/:userId/role",
    verifyJWT,
    authorizeRoles("admin"),
    updateUserRole
);

export default router;