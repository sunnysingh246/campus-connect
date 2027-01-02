import mongoose from "mongoose";
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        minlength: 8,
        select: false
    },

    role: {
        type: String,
        enum: ["student", "teacher", "admin"],
        default: "student"
    },

    department: {
        type: String,
        required: true,
        trim: true
    },

    semester: {
        type: Number,
        min: 1,
        max: 8,
        required: function () {
            return this.role === "student"
        }
    },

    profilePicture: {
        type: String,
        default: ""
    },

    bio: {
        type: String,
        trim: true,
        maxlength: 300,
        default: ""
    },

    skills: {
        type: [String],
        default: []
    },

    socialLinks: {
        github: {
            type: String,
            default: ""
        },
        linkedin: {
            type: String,
            default: ""
        },
        portfolio: {
            type: String,
            default: ""
        }
    },

    savedPost: [
        {
            type: mongoose.Types.ObjectId,
            ref: "Post"
        }
    ],

    followers: [
        {
            type: mongoose.Types.ObjectId,
            ref: "User"
        }
    ],

    following: [
        {
            type: mongoose.Types.ObjectId,
            ref: "User"
        }
    ],

    isDeleted: {
        type: Boolean,
        default: false
    },

    deletedAt: {
        type: Date,
        default: null
    },

    recoveryExpiresAt: {
        type: Date,
        default: null
    },

    resetPasswordToken: {
        type: String,
        default: null
    },

    resetPasswordExpires: {
        type: Date,
        default: null
    },

    resetPasswordUsed: {
        type: Boolean,
        default: false
    },

    tokenVersion: {
        type: Number,
        default: 0
    }
}, { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 12);
});

// Compare password
userSchema.methods.isPasswordCorrect = async function (password) {
    return bcrypt.compare(password, this.password);
};

// Never expose password in JSON
userSchema.set("toJSON", {
    transform: function (doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
    }
});

const User = mongoose.model("User", userSchema);

export default User;
