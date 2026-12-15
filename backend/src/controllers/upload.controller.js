import { randomUUID } from "crypto";
import { toFile } from "@imagekit/nodejs";

import User from "../models/user.model.js";
import imagekit from "../config/imagekit.js";

import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";


// Upload profile picture
const uploadProfilePicture = asyncHandler(async (req, res) => {

    // Check if file exists
    if (!req.file) {
        throw new ApiError(400, "Profile picture is required");
    }

    // Get file extension
    const extensions = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };

    const fileExtension = extensions[req.file.mimetype];

    const fileName = `profile-${randomUUID()}.${fileExtension}`;

    // Upload image to ImageKit
    const uploadedImage = await imagekit.files.upload({
        file: await toFile(req.file.buffer, fileName),
        fileName,
        folder: "/campusConnect/profiles"
    });

    // Update user's profile picture
    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                profilePicture: uploadedImage.url
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedUser) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            updatedUser,
            "Profile picture uploaded successfully"
        )
    );

});


export {
    uploadProfilePicture
};