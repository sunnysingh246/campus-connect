import { Router } from "express";
import upload from "../middlewares/upload.middleware.js"

import {
    getUserProfile,
    updateUserProfile,
    uploadProfilePicture
} from "../controllers/user.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Get profile
router.get("/profile", getUserProfile);

// Update profile
router.patch("/profile", updateUserProfile);

router.patch(
    "/profile/picture",
    upload.single("profilePicture"),
    uploadProfilePicture
);

export default router;