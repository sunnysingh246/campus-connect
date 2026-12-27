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

    //fetch only parent comment
    const comments = await Comment.find({
        post: postId,
        parentComment: null
    })
        .populate("author", "name profilePicture")
        .sort({ createdAt: -1 });

    //fetch reply for each comment
    const commentWithReplies = await Promise.all(
        comments.map(async (comment) => {
            const replies = await Comment.find({
                parentComment: comment._id
            })
                .populate("author", "name profilePicture")
                .sort({ createdAt: -1 })

            return {
                ...comment.toObject(),
                replies
            };
        })
    );
    return res.status(200).json(
        new ApiResponse(
            200,
            commentWithReplies,
            "comments fetched successfully"
        )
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

//Reply to comment
const replyToComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const { content } = req.body;

    //validate reply content
    if (!content || !content.trim()) {
        throw new ApiError(400, "Reply cannot be empty")
    }

    //Find parent comment
    const parentComment = await Comment.findById(commentId);

    if (!parentComment) {
        throw new ApiError(404, "Comment not found");
    }

    //Create a reply
    const reply = await Comment.create({
        post: parentComment.post,
        author: req.user._id,
        content,
        parentComment: parentComment._id
    });

    //Notify original commentator(not reply yourself)
    if (parentComment.author.toString() !== req.user._id.toString()) {
        await Notification.create({
            recipient: parentComment.author,
            sender: req.user._id,
            type: "reply",
            post: parentComment.post,
            comment: reply._id,
            message: `${req.user.name} replied to your comment`
        });
    }

    return res.status(201).json(
        new ApiResponse(200, reply, "Reply added successfully")
    )
});


//Unread notification count
const getUnreadNotificationCount = asyncHandler(async (req, res) => {
    const unreadCount = Notification.countDocuments({
        recipient: req.user._id,
        isRead: false
    })

    return res.status(200).json(
        new ApiResponse(
            200,
            { unreadCount },
            "unread notifications fetched successfully"
        )
    );
});


export {
    createComment,
    getPostComments,
    deleteComment,
    replyToComment,
    getUnreadNotificationCount
};

