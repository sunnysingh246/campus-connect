import Comment from "../models/comment.model.js";
import Post from "../models/post.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import Notification from "../models/notification.model.js";


//Create a comment
const createComment = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
        throw new ApiError(400, "Comment can't be empty");
    }

    const post = await Post.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found");
    }

    const comment = await Comment.create({
        post: postId,
        author: req.user._id,
        content
    });

    // Create notification (don't notify yourself)
    if (post.author.toString() !== req.user._id.toString()) {
        await Notification.create({
            recipient: post.author,
            sender: req.user._id,
            type: "comment",
            post: post._id,
            comment: comment._id,
            message: `${req.user.name} commented on your post`
        });
    }

    return res.status(201).json(
        new ApiResponse(201, comment, "Comment added successfully")
    );
});


//Get all comment of a post
const getPostComments = asyncHandler(async (req, res) => {
    const { postId } = req.params;

    const post = await Post.findById(postId);

    if (!post) {
        throw new ApiError(400, "Post not found")
    }

    const comments = await Comment.find({ post: postId })
        .populate("author", "name profilePicture")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, comments, "Comments fetced successfully")
    );
});

//Delete comment
const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId)

    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }
    if (comment.author.toString() !== req.user._id.toString()) {
        throw new ApiError(404, "You cannot delete someone else's comment")
    }

    await comment.deleteOne();
    return res.status(200).json(
        new ApiResponse(200, {}, "Comment deleted successfully")
    );
});


export {
    createComment,
    getPostComments,
    deleteComment
};

