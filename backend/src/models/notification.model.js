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
        required: true
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;