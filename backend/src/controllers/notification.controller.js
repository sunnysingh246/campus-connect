import Notification from "../models/notification.model.js"
import ApiError from "../utils/apiError.js"
import ApiResponse from "../utils/apiResponse.js"
import asyncHandeler from "../utils/asyncHandler.js"


//Get all notification
const getNotification = asyncHandeler(async (req, res) => {

    const notification = await Notification.find({
        recipient: req.user._id
    })
        .populate("sender", "name profilePicture")
        .populate("post", "content")
        .sort({ createdAt: -1 })

    return res.status(200).json(
        new ApiResponse(
            200,
            notification,
            "Notification fetched successfully"
        )
    );
});


//mark notofication as read
const markAsRead = asyncHandeler(async (req, res) => {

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
const markAllAsRead = asyncHandeler(async (req, res) => {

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
const deleteNotification = asyncHandeler(async (req, res) => {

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

export {
    getNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification
}
