import Post from "../models/post.model.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";


//Create new post
const createPost = asyncHandler(async (req, res) => {
    const { content, image } = req.body;

    //A post must be text or image
    if (!content.trim() && !image.trim()) {
        throw new ApiError(400, "Post cannot be empty");
    }

    const post = Post.create({
        author: req.user._id,
        content: content || "",
        image: image || ""
    });

    return res
        .status(201)
        .json(new ApiResponse(201, post, "Post created successfully"));
});


//Get all post
const getAllPost = asyncHandler(async (req, res) => {
    const post = await Post.find()
        .populate("author", "name profilePicture department semester")
        .sort({ createdAt: -1 })

    return res
        .status(200)
        .json(new ApiResponse(200, post, "Post fetched successfully"))
});


//Update a post
const updatePost = asyncHandler(async (req, res) => {
    const { content } = req.body
    const { postId } = req.params

    if (!content.trim()) {
        throw new ApiError(400, "Post content cannot be empty");
    }

    const post = await Post.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found")
    }

    if (post.author.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You cannot update someone else's post");
    }

    post.content = content;
    await post.save()

    return res
        .status(200)
        .json(new ApiResponse(200, post, "Pos updated succeessfully"))
});

//Delete a post
const deletePost = asyncHandler(async (req, res) => {
    const { postId } = req.params

    const post = await Post.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found")
    }

    if (post.author.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You cannot delete someone else's post");
    }

    await post.deleteOne();

    return res
        .status(200)
        .json(new ApiResponse, {}, "Post deleted successfully")
});


//Like posts
const likePost = asyncHandler(async (req, res) => {
    const { postID } = req.params;
    const post = await Post.findById(postID)

    if (!post) {
        throw new ApiError(404, "Post not found");
    }

    const alreadyLikedPost = post.likes.some(
        (id) => id.toString() === req.User._id.toString()
    )
    if (alreadyLikedPost) {
        throw new ApiError(400), "You have already liked the post"
    }

    post.likes.push(req.user._id)

    await post.save();

    return res.status(200).json(
        new ApiResponse(200, post, "Post liked successfully")
    )
});


//Unlike post
const unlikePost = asyncHandler(async (req, res) => {
    const { postID } = req.params;
    const post = await Post.findById(postID);

    if (!post) {
        throw new ApiError(404, "Posty not found")
    }
    post.likes = post.likes.filter(
        (id) => id.toString() !== req.user._id.toString()
    );
    await post.save()

    return res.status(200).json(
        new ApiResponse(200, "Post unliked successfully")
    )
});

export {
    createPost,
    getAllPost,
    updatePost,
    deletePost,
    likePost,
    unlikePost
};