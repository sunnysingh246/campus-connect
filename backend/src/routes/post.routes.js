import { Router } from "express"

import {
    createPost,
    getAllPost,
    updatePost,
    deletePost
} from "../controllers/post.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";
import { create } from "node:domain";

const router = Router()

//Create a post
router.post("/", verifyJWT, createPost);

//Get all post
router.get("/", verifyJWT, getAllPost);

//update a post
router.patch("/", verifyJWT, updatePost);

//Delete a post
router.delete("/:postId", verifyJWT, deletePost);


export default router;
