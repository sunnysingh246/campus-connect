import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import Comment from "../models/comment.model.js"

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/apiError.js";

const getDashboardStats = asyncHandler(async (req, res) => {

    const [
        totalUsers,
        totalStudents,
        totalTeachers,
        totalPosts,
        totalComments,
        totalReports,
        pendingReports
    ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: "student" }),
        User.countDocuments({ role: "teacher" }),
        Post.countDocuments(),
        Comment.countDocuments(),
        Report.countDocuments(),
        Report.countDocuments({ status: "pending" })
    ]);


    return res.status(200).json(
        new ApiResponse(200, {
            totalUsers,
            totalStudents,
            totalTeachers,
            totalPosts,
            totalComments,
            totalReports,
            pendingReports
        }, "Admin dashboard statistics fetched successfully")
    )

});

export { getDashboardStats };