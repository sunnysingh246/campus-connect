import { Router } from "express";

import {
    getUserProfile,
    updateUserProfile,
    followUser,
    unfollowUser
    
} from "../controllers/user.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Get profile
router.get("/profile", getUserProfile);

// Update profile
router.patch("/profile", updateUserProfile);

// Follow a user
router.post("/:userId/follow", verifyJWT, followUser);

// Unfollow a user
router.delete("/:userId/follow", verifyJWT, unfollowUser);

export default router;