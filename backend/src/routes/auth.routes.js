import { Router } from "express";

import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    forgotPassword
} from "../controllers/auth.controller.js";

import {
    verifyJWT
} from "../middlewares/auth.middleware.js";

const router = Router();


// Public routes

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/forgot-password", forgotPassword);


// Protected routes

router.post("/logout", verifyJWT, logoutUser);

router.get("/me", verifyJWT, getCurrentUser);


export default router;