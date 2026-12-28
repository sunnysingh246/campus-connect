import { Router } from "express"

import {
    createPost,
    getAllPost,
    updatePost,
    deletePost,
    likePost,
    unlikePost,
    savePost,
    unsavePost,
    getSavedPosts,
    getFollowingFeed,
    sharePost
} from "../controllers/post.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";


const router = Router()

//Create a post
router.post("/", verifyJWT, createPost);

//Get all post
router.get("/", getAllPost);

//update a post
router.patch("/", verifyJWT, updatePost);

//Delete a post
router.delete("/:postId", verifyJWT, deletePost);

// Like a post
router.post("/:postId/like", verifyJWT, likePost);

// Unlike a post
router.delete("/:postId/like", verifyJWT, unlikePost);

// Get all saved posts
router.get("/saved", verifyJWT, getSavedPosts);

// Save a post
router.post("/:postId/save", verifyJWT, savePost);

// Remove a saved post
router.delete("/:postId/save", verifyJWT, unsavePost);

//Get following feed
router.get("/following", verifyJWT, getFollowingFeed);

// Share an existing post
router.post("/:postId/share", verifyJWT, sharePost);


export default router;

