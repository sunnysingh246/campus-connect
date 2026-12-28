import mongoose from "mongoose";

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
            type: mongoose.Types.ObjectId,
            ref: "User"
        },

    ],
    
    sharedFrom: {
        type: mongoose.Types.ObjectId,
        ref: "Post",
        default: null
    }
}, { timestamps: true })

const Post = mongoose.model("Post", postSchema);

export default Post;