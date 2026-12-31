import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import Comment from "../models/comment.model.js"

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/apiError.js";
import ApiError from "../utils/apiError.js";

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

// Admin: Get all users
const getAllUsers = asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));

    const skip = (page - 1) * limit;
    const search = req.query.search?.trim() || "";

    const filter = {};
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { department: { $regex: search, $options: "i" } }
        ];
    }

    const [users, totalUsers] = await Promise.all([
        User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        User.countDocuments(filter)
    ]);

    return res(200).json(
        new ApiResponse(200, {
            users,
            currentPage: page,
            totalPages: Math.ceil(totalUsers / limit),
            totalUsers
        }, "user fetched successfully")
    );
});

//Update user role
const updateUserRole = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { role } = req.body;

    const allowedUser = ["student", "teacher", "admin"];
    if (!allowedUser) {
        throw new ApiError(400, "Invalid user role")
    }

    const user = await User.findById(userId)
    if (!user) {
        throw new ApiError(400, "user not found")
    }

    if (user._id.toString() === req.user._id.toString()) {
        throw new ApiError(400, "You cannot change your own role")
    }

    user.role = role;
    await user.save();

    return res.status(200).josn(
        new ApiResponse(
            200,
            user,
            "user role updated successfully"
        )
    );
});

//Admi delete user
const deleteUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
        throw new ApiError(400, "You cannot delete your own account")
    }
})


export {
    getDashboardStats,
    getAllUsers,
    updateUserRole
};