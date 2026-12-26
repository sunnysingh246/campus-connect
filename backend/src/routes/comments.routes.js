import { Router } from "express"
import {
    createComment,
    getPostComments,
    deleteComment,
    replyToComment
} from "../controllers/comment.controller.js";


import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router()

// Create a comment
router.post("/:postId", verifyJWT, createComment);

// Get comments of a post
router.get("/:postId", verifyJWT, getPostComments);

// Delete a comment
router.delete("/:commentId", verifyJWT, deleteComment);

//Replt to comment
router.post("/:commentId/reply", verifyJWT, replyToComment);

export default router;