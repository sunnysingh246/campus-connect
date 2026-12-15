import User from "../models/user.model.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import imagekit from "../config/imagekit.js";
import { toFile } from "@imagekit/nodejs";
import { randomUUID } from "crypto";



//Get user profile
const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                user,
                "Profile fetched successfully"
            )
        );
});


// Update user profile
const updateUserProfile = asyncHandler(async (req, res) => {

    const { name, bio, skills, socialLinks } = req.body;

    const allowedFields = ["name", "bio", "skills", "socialLinks"];

    const invalidFields = Object.keys(req.body).filter(
        (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        throw new ApiError(
            400,
            `Fields cannot be updated: ${invalidFields.join(", ")}`
        );
    }

    const updateData = {};

    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            throw new ApiError(400, "Invalid name");
        }

        updateData.name = name.trim();
    }

    if (bio !== undefined) {
        if (typeof bio !== "string") {
            throw new ApiError(400, "Bio must be a string");
        }

        updateData.bio = bio.trim();
    }

    if (skills !== undefined) {
        if (!Array.isArray(skills) ||
            !skills.every(skill => typeof skill === "string" && skill.trim())) {
            throw new ApiError(400, "Skills must be an array of strings");
        }

        updateData.skills = skills.map(skill => skill.trim());
    }

    if (socialLinks !== undefined) {
        if (
            !socialLinks ||
            typeof socialLinks !== "object" ||
            Array.isArray(socialLinks)
        ) {
            throw new ApiError(400, "Invalid social links");
        }

        const allowedLinks = ["github", "linkedin", "portfolio"];

        const invalidLinks = Object.keys(socialLinks).filter(
            key => !allowedLinks.includes(key)
        );

        if (invalidLinks.length > 0) {
            throw new ApiError(400, "Invalid social link fields");
        }

        if (!Object.values(socialLinks).every(
            value => typeof value === "string"
        )) {
            throw new ApiError(400, "Social links must be strings");
        }

        updateData.socialLinks = socialLinks;
    }

    if (Object.keys(updateData).length === 0) {
        throw new ApiError(400, "No valid fields provided");
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { $set: updateData },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedUser) {
        throw new ApiError(404, "User not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedUser,
                "Profile updated successfully"
            )
        );
});


//Upload prorile picture
const uploadProfilePicture = asyncHandler(async (req, res) => {

    if (!req.file) {
        throw new ApiError(400, "Plese upload an image");
    }

    const fileExtension = req.file.originalname.split(".").pop();
    const fileName = `profile-${randomUUID()}.${fileExtension}`

    //upload image to imagekit 
    const uploadResponse = await imagekit.files.upload({
        file: await toFile(req.file.buffer, fileName),
        fileName,
        folder: "/campusConnect/profiles"
    });

    //update user profile
    const updatedUser = User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                profilePicture: uploadResponse.url
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedUser) {
        throw new ApiError(404, "User not found")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedUser,
                "Profile picture updated successfully."
            )
        )

})


export {
    getUserProfile,
    updateUserProfile,
    uploadProfilePicture
};