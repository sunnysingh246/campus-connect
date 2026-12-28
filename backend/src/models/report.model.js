import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
    reporter: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    post: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    reason: {
        type: String,
        enum: [
            "spam",
            "harassment",
            "inappropriate",
            "fake-information",
            "other"
        ],
        required: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500
    },

    status: {
        type: String,
        enum: ["pending", "reviewed", "resolved", "rejected"],
        default: "pending"
    }

}, { timestamps: true });

const Report = mongoose.model("Report", reportSchema);

export default Report;