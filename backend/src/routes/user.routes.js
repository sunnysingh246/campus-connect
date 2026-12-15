import { Router } from "express";

import {
    getUserProfile,
    updateUserProfile,
    
} from "../controllers/user.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Get profile
router.get("/profile", getUserProfile);

// Update profile
router.patch("/profile", updateUserProfile);

export default router;