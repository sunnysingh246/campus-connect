import mongoose from "mongoose";
import { kMaxLength } from "node:buffer";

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
            type: string,
            required: true,
            trim: true,
            maxLength: 1000
        }
    }, { timestamps: true }
);

const Comment = mongoose.model("Comment", commentSchema)
export default Comment;