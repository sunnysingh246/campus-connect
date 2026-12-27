import Notification from "../models/notification.model.js"
import ApiError from "../utils/apiError.js"
import ApiResponse from "../utils/apiResponse.js"
import asyncHandler from "../utils/asyncHandler.js"


//Get all notification
const getNotifications = asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));

    const skip = (page - 1) * limit;

    const notifications = await Notification.find({
        recipient: req.user._id
    })
        .populate("sender", "name profilePicture")
        .populate("post", "content")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const totalNotifications = await Notification.countDocuments({
        recipient: req.user._id
    });

    return res.status(200).json(
        new ApiResponse(200, {
            notifications,
            currentPage: page,
            totalPages: Math.ceil(totalNotifications / limit),
            totalNotifications
        }, "Notifications fetched successfully")
    );
});

//mark notification as read
const markAsRead = asyncHandler(async (req, res) => {

    const { notificationId } = req.params;

    const notification = await Notification.find({
        _id: notificationId,
        recipient: req.user._id
    });

    if (!notification) {
        throw new ApiError(404, "Notification not found");
    }

    notification.isRead = true

    await notification.save()

    return res.status(200).json(
        new ApiResponse(
            200,
            notification,
            "Notifications marked as read"
        )
    );
});


//Mark all notification as read
const markAllAsRead = asyncHandler(async (req, res) => {

    await Notification.updateMany(
        {
            recipient: req.User._id,
            isRead: false
        },
        {
            $set: { isRead: true }
        }
    )

    return res.status(200).json(
        200,
        {},
        "All notofication marked as read"
    )
})

//Delete notification
const deleteNotification = asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    const notification = await Notification.findOneAndDelete({
        _id: notificationId,
        recipient: req.user._id
    });

    if (!notification) {
        throw new ApiError(404, "Notification not found")
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Notification deleted successfully"
        )
    );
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
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getUnreadNotificationCount
}
