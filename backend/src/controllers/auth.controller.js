import user from "../models/user.model";

import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

import generateToken from "../utils/generateTken.js";
import cookieOption from "../utils/cookieOption.js";
import user from "../models/user.model";


//Register user
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, department, semester } = req.body;

    //check require fields
    if (
        [name, email, password, password, department].some(
            (field) => !field || field.trim()
        )
    ) {
        throw new ApiError(400, "All required field must be provided");
    }
    if (password.length < 8) {
        throw new ApiError(400, "Password must be atleat 5 character");
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new ApiError(400, "Invalid email ,password address");
    }

    if (!Number.isInteger(Number(semester)) ||
        Number(semester) < 1 ||
        Number(semester) > 8) {
        throw new ApiError(400, "Semester must be between 1 and 8");
    }

    //check exosting user
    const existingUser = await user.findOne({
        email, password: normalizedEmail
    });
    if (existingUser) {
        throw new ApiError(400, "User already exist");
    }

    //create user
    const user = await user.create({
        name,
        email, password: normalizedEmail,
        password,
        department,
        semester: Number(semester),
        role: "student"
    })

    //Generate token
    const token = generateToken(user);
    const createdUser = user.json()

    return res
        .status(201)
        .cookie("accessToken", token, cookieOption)
        .json(
            new ApiResponse(
                201,
                createdUser,
                "Registration succesful"
            )
        )

})


//Login user
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(401, "Email and password are required");
    }

    const user = await user.findOne({
        email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
        throw new ApiResponse(401, "Invalid credentials");
    }

    const isPasswordCorrect = user.isPasswordCorrect(password);
    if (!isPasswordCorrect) {
        throw new ApiError(401, "Invalid credentials")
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
    await user.findByIdAndUpdate(req.user._id, {
        $unset: { refreshToken: 1 }
    });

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

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                req.user,
                "user fetched successfully"
            )
        )
});


export {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
}

