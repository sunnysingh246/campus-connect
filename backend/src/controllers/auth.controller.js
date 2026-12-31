import User from "../models/user.model.js";

import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

import generateToken from "../utils/generateTken.js";
import cookieOption from "../utils/cookieOption.js";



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


export {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
}

