import Report from "../models/report.model.js";
import Post from "../models/post.model.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

//Report a post
const createReport = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const { reason, description } = req.body;

    const validReasons = [
        "spam",
        "harassment",
        "inappropriate",
        "fake-information",
        "other"
    ];
    if (!validReasons.includes(reason)) {
        throw new ApiError(404, "Invalid report")
    }

    const post = await Post.findById(postId);
    if (!post) {
        throw new ApiError(404, "Post not found")
    }

    if (post.author.toString() == req.user._id.toString()) {
        throw new ApiError(400, "You cannot report your own post")
    }

    const existigReport = await Post.findOne({
        reporter: req.user._id,
        post: postId
    })
    if (existigReport) {
        throw new ApiError(400, "You have already reported this post")
    }

    const report = await Report.create({
        reporter: req.user._id,
        post: postId,
        reason,
        description
    });

    return res.status(201).json(
        new ApiResponse(201, report, "Post reported successfully")
    );
});

//Get all report
const getAllReports = asyncHandler(async (req, res) => {
    const reports = await Report.find()
        .populate("reporter", "name email profilePicture")
        .populate({
            path: "post",
            populate: {
                path: author,
                select: "name email profilePicture"
            }
        })
        .sort({ createdAt: -1 })
    return res.status(200).json(
        new ApiResponse(
            200,
            reports,
            "All reports fetched Successfully"
        )
    );
});

//update report status
const updateReportStatus = asyncHandler(async (req, res) => {
    const { reportId } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
        "pending",
        "reviewed",
        "resolved",
        "rejected"
    ];

    if (!allowedStatuses.includes(status)) {
        throw new ApiError(400, "Invalid report")
    }

    const report = await Report.findByIdAndUpdate(
        reportId,
        { status },
        { new: true, runValidators: true }
    );

    if (!report) {
        throw new ApiError(400, "Report not found")
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            report,
            "Report status updated successfully"
        )
    );
});

export {
    createReport,
    getAllReports,
    updateReportStatus
};