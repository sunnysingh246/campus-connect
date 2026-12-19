import { Router } from "express"

import {
    createPost,
    getAllPost,
    updatePost,
    deletePost,
    likePost,
    unlikePost
} from "../controllers/post.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";


const router = Router()

//Create a post
router.post("/", verifyJWT, createPost);

//Get all post
router.get("/", verifyJWT, getAllPost);

//update a post
router.patch("/", verifyJWT, updatePost);

//Delete a post
router.delete("/:postId", verifyJWT, deletePost);

// Like a post
router.post("/:postId/like", verifyJWT, likePost);

// Unlike a post
router.delete("/:postId/like", verifyJWT, unlikePost);


export default router;

