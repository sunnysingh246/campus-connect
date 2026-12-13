import mongoose from "mongoose";
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        require: true,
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
        kMaxLength: 8,
        select: false
    },
    role: {
        type: String,
        enum: ["Strudent", "Teacher", "Admin"],
    },
    department: {
        type: String,
        require: true,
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
}, { timestamps: true }
);

//hash password before saving
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 12);
});

//compare password
userSchema.methhods.ispasswordCorrect = async function () {
    return await bcrypt.hash(password, this.password)
};

//never expose password in json
userSchema.set("toJSON", {
    transform: function (doc, ret) {
        delete ret.password,
            delete ret.__v;
    }
});

const user = mongoose.model("User", userSchema);


export default user;
