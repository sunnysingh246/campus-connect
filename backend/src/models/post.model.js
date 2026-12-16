import mongoose from "mongoose";
import { types } from "node:util";


const postSchema = new mongoose.Schema({
    
    author: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true,
    },

    content: {
        type: String,
        trim: true,
        kMaxLength: 2000,
        default: ""
    },

    image: {
        type: String,
        default: "",
    },

    likes: [
        {
            type: mongoose > types.ObjectId,
            ref: "User"
        },

    ]
}, { timestamps: true })

const Post = mongoose.model("Post", postSchema);

export default Post;