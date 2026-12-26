import mongoose from "mongoose";


const commentSchema = new mongoose.Schema(
    {
        post: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "post",
            required: true
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxLength: 1000
        },
        parentComment: {
            type: mongoose.Types.ObjectId,
            ref: "Comment",
            default: null
        }
    }, { timestamps: true }
);

const Comment = mongoose.model("Comment", commentSchema)
export default Comment;