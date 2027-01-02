import User from "../models/user.model.js";

import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

import generateToken from "../utils/generateTken.js";
import cookieOption from "../utils/cookieOption.js";

import crypto from "crypto";
import transporter from "../config/email.js";


//Register user
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, department, semester } = req.body;

    if ([name, email, password, department].some(
        (field) => typeof field !== "string" || !field.trim()
    )) {
        throw new ApiError(400, "All required fields must be provided");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters");
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new ApiError(400, "Invalid email address");
    }

    const sem = Number(semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
        throw new ApiError(400, "Semester must be between 1 and 8");
    }

    if (await User.exists({ email: normalizedEmail })) {
        throw new ApiError(409, "User already exists");
    }

    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        department: department.trim(),
        semester: sem,
        role: "student"
    });

    const token = generateToken(user);
    const createdUser = user.toObject();
    delete createdUser.password;

    return res
        .status(201)
        .cookie("accessToken", token, cookieOption)
        .json(new ApiResponse(201, createdUser, "Registration successful"));
});


//Login user
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" ||
        !email.trim() || !password) {
        throw new ApiError(401, "Email and password are required");
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
        throw new ApiError(401, "Invalid credentials");
    }

    const isPasswordCorrect = await user.isPasswordCorrect(password);

    if (!isPasswordCorrect) {
        throw new ApiError(401, "Invalid credentials");
    }

    // Block deactivated accounts
    if (user.isDeleted) {
        throw new ApiError(
            403,
            "Your account is deactivated. Please recover your account."
        );
    }


    const token = generateToken(user)

    const loggedUser = user.toJSON()

    return res
        .status(200)
        .cookie("accessToken", token, cookieOption)
        .json(
            new ApiResponse(
                200,
                loggedUser,
                "Login successful"
            )
        );

});

//Forgot passowrd
const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
        throw new ApiError(400, "Email is required");
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    });

    // Avoid revealing whether an email is registered
    if (!user) {
        return res.status(200).json(
            new ApiResponse(
                200,
                {},
                "If the email is registered, a password reset link will be sent."
            )
        );
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before storing it
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    user.resetPasswordUsed = false;

    await user.save({ validateBeforeSave: false });

    // Create reset link
    const resetURL =
        `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    try {
        await transporter.sendMail({
            from: `"CampusConnect" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "CampusConnect Password Reset",
            html: `
                <h2>Password Reset Request</h2>
                <p>You requested to reset your CampusConnect password.</p>
                <p>This link expires in 15 minutes.</p>
                <a href="${resetURL}">Reset Password</a>
                <p>If you didn't request this, ignore this email.</p>
            `
        });
    } catch (error) {
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        user.resetPasswordUsed = false;

        await user.save({ validateBeforeSave: false });

        throw new ApiError(500, "Unable to send password reset email");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "If the email is registered, a password reset link will be sent."
        )
    );
});


// Logout user
const logoutUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .clearCookie("accessToken", cookieOption)
        .clearCookie("refreshToken", cookieOption)
        .json(
            new ApiResponse(
                200,
                null,
                "Logout successful")
        );
});


//get current user
const getCurrentUser = asyncHandler(async (req, res) => {

    const user = req.user.toObject();

    delete user.password;

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                user,
                "User fetched successfully"
            )
        );
});


//Reset password controller
const resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { newPassword, confirmPassword } = req.body;

    //Validate input
    if (!token || !newPassword || !confirmPassword) {
        throw new ApiError(
            400,
            "Token,newPassword and confirmPassowrd is required"
        )
    }

    if (newPassword !== confirmPassword) {
        throw new ApiError(400, "Password do not match")
    }
    if (newPassword.length < 8) {
        throw new ApiError(
            400,
            "Password must be at least 8 characters long"
        )
    }

    //Hash received token
    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    //find user with valid reset token
    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() },
        resetPasswordUsed: false
    });

    if (!user) {
        throw new ApiError(400, "Invalid or expired reset password link")
    }

    //Update password
    user.password = newPassword;

    // Invalidate all previous login sessions
    user.tokenVersion += 1;

    //Invalidate reset token
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    user.resetPasswordUsed = true

    await user.save()

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Password reset successfully. Please login with your new password"
        )
    );
})


export {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    forgotPassword,
    resetPassword
}

