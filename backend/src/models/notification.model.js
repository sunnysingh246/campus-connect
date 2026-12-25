import mongoose from "mongoose"

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sender: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    type: {
        type: String,
        enum: ["like", "comment", "reply"],
        required: true
    },
    post: {
        type: mongoose.Types.ObjectId,
        ref: "Post"
    },
    comment: {
        type: mongoose.Types.ObjectId,
        ref: "Comment"
    },
    message: {
        type: String,
        required: True
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

const Notification = mongoose.Model("Notification", notificationSchema)

export default Notification;