import Post from "../models/post.model.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/user.model.js"
import Comment from "../models/comment.model.js"
import Notification from "../models/notification.model.js";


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


//Get all posts
const getAllPost = asyncHandler(async (req, res) => {

    //Pagination
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    // Search and department
    const search = req.query.search?.trim() || "";
    const department = req.query.department?.trim() || "";

    //Sorting
    const sortBy = req.query.sortBy || "latest";

    let sortOption = { createdAt: -1 };

    if (sortBy === "oldest") {
        sortOption = { createdAt: 1 };
    }

    //Create filter
    const filter = {};

    // Search posts by content
    if (search) {
        filter.content = {
            $regex: search,
            $options: "i"
        };
    }

    // Department filtering
    if (department) {
        const users = await User.find({
            department: {
                $regex: `^${department}$`,
                $options: "i"
            }
        }).select("_id");

        const authorIds = users.map(user => user._id);

        filter.author = { $in: authorIds };
    }

    //Fetch posts
    let posts;

    if (sortBy === "mostLiked") {

        posts = await Post.aggregate([
            { $match: filter },
            {
                $addFields: {
                    likeCount: {
                        $size: { $ifNull: ["$likes", []] }
                    }
                }
            },
            { $sort: { likeCount: -1, createdAt: -1 } },
            { $skip: skip },
            { $limit: limit }
        ]);

        posts = await Post.populate(posts, {
            path: "author",
            select: "name profilePicture department semester"
        });

    } else {

        posts = await Post.find(filter)
            .populate("author", "name profilePicture department semester")
            .populate({
                path: "sharedFrom",
                populate: {
                    path: "author",
                    select: "name profilePicture department semester"
                }
            })
            .sort(sortOption)
            .skip(skip)
            .limit(limit);

    }

    //Total posts
    const totalPosts = await Post.countDocuments(filter);

    // 7. Add like count and comment count
    const postsWithCounts = await Promise.all(
        posts.map(async (post) => {

            const commentCount = await Comment.countDocuments({
                post: post._id
            });

            const likeCount = post.likes?.length ??
                post.likeCount ??
                0;

            return {
                ...post.toObject(),
                likeCount,
                commentCount
            };

        })
    );

    // Final response
    return res.status(200).json(
        new ApiResponse(
            200,
            {
                posts: postsWithCounts,
                currentPage: page,
                totalPages: Math.ceil(totalPosts / limit),
                totalPosts
            },
            "Posts fetched successfully"
        )
    );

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

    const post = await Post.findById(postID);

    if (!post) {
        throw new ApiError(404, "Post not found");
    }

    // Check if user already liked the post
    const alreadyLikedPost = post.likes.some(
        (id) => id.toString() === req.user._id.toString()
    );

    if (alreadyLikedPost) {
        throw new ApiError(400, "You have already liked the post");
    }

    // Add user's ID to likes
    post.likes.push(req.user._id);

    // Save the post
    await post.save();

    // Create notification (don't notify yourself)
    if (post.author.toString() !== req.user._id.toString()) {
        await Notification.create({
            recipient: post.author,
            sender: req.user._id,
            type: "like",
            post: post._id,
            message: `${req.user.name} liked your post`
        });
    }

    return res.status(200).json(
        new ApiResponse(200, post, "Post liked successfully")
    );
});


//Unlike post
const unlikePost = asyncHandler(async (req, res) => {
    const { postID } = req.params;
    const post = await Post.findById(postID);

    if (!post) {
        throw new ApiError(404, "Post not found")
    }
    post.likes = post.likes.filter(
        (id) => id.toString() !== req.user._id.toString()
    );
    await post.save()

    return res.status(200).json(
        new ApiResponse(200, "Post unliked successfully")
    )
});


//save a post
const savePost = asyncHandler(async (req, res) => {
    const { postId } = req.params;

    const post = await Post.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found")
    }

    const user = await User.findById(req.user._id)
    if (user.savedPost.includes(postId)) {
        throw new ApiError(400, "Post already saved")
    }

    user.savedPost.push(postId);
    await user.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            user.savedPost,
            "post saved successfully"
        )
    );

});


//Remove a saved post
const unsavePost = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const user = await User.findById(user._id);

    if (!user) {
        throw new ApiError(404, "user not found")
    }

    user.savedPost = user.savedPost.filter(
        id => id.toString() !== postId
    );
    await user.save()

    return res.status(200).json(
        new ApiResponse(200, user.savedPost, "Post removed from saved post")
    );
});

//Get saved post
const getSavedPosts = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
        .populate({
            path: "savedPosts",
            populate: {
                path: "author",
                select: "name profilePicture department semester"
            }
        });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            user.savedPost,
            "Saved posts fetched successfully"
        )
    );
});

//Get following feed
const getFollowingFeed = asyncHandler(async (req, res) => {
    //Find user following by logged-in user
    const { user } = await User.findById(req.user_id)
        .select("following")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    //fetch feed from followed feed
    const posts = await Post.find({
        author: { $in: user.following }
    })
        .populate("author", "name profilePicture department semester")
        .populate({
            path: "sharedFrom",
            populate: {
                path: "author",
                select: "name profilePicture department semester"
            }
        })
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(
            200,
            posts,
            "Following feed fetched successfully"
        )
    )
});

//share post
const sharePost = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const { content } = req.body;

    //find original post
    const originalPost = await Post.findById(postId)

    if (!originalPost) {
        throw new ApiError(404, "Post not found")
    }

    //Prevent sharing a shared post (for now)
    if (originalPost.sharedFrom) {
        throw new ApiError(404, "Cannot share a already shared post")
    }

    //Create share post
    const sharedPost = await Post.create(
        {
            author: req.user._id,
            content: content || "",
            sharedFrom: originalPost._id
        }
    )
    return res.status(200).json(
        new ApiResponse(
            200,
            sharedPost,
            "Post shared successfully"
        )
    );
});

export {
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
};