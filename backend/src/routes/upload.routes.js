import { Router } from "express";
import { uploadProfilePicture } from "../controllers/upload.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";

const router = Router()

//Protected profile picture upload route
router.post(
    "/profile-picture",
    verifyJWT,
    upload.single("profilePicture"),
    uploadProfilePicture
)


export default router;