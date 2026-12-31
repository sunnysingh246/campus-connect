import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import cookieOption from "../utils/cookieOption.js"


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

//follw user
const followUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    if (currentUserId.toString() === userId) {
        throw new ApiError(400, "You cannot follow yourself");
    }

    const userToFollow = await User.findById(userId);

    if (!userToFollow) {
        throw new ApiError(404, "User not found");
    }

    const currentUser = await User.findById(currentUserId);

    if (currentUser.following.includes(userId)) {
        throw new ApiError(400, "You are already following this user");
    }

    currentUser.following.push(userId);
    userToFollow.followers.push(currentUserId);

    await currentUser.save();
    await userToFollow.save();

    return res.status(200).json(
        new ApiResponse(200, null, "User followed successfully")
    );
});

//unfollow a user
const unfollowUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    const currentUser = await User.findById(currentUserId);
    const userToUnfollow = await User.findById(userId);

    if (!userToUnfollow) {
        throw new ApiError(404, "User not found");
    }

    if (!currentUser.following.includes(userId)) {
        throw new ApiError(400, "You are not following this user");
    }

    currentUser.following = currentUser.following.filter(
        id => id.toString() !== userId
    );

    userToUnfollow.followers = userToUnfollow.followers.filter(
        id => id.toString() !== currentUserId.toString()
    );

    await currentUser.save();
    await userToUnfollow.save();

    return res.status(200).json(
        new ApiResponse(200, null, "User unfollowed successfully")
    );
});

//Get followers
const getFollowers = asyncHandler(async (req, res) => {

    const { userId } = req.params
    const user = User.findById(userId)
        .populate("followers", "name profilePicture department semester")

    if (!user) {
        throw new ApiError(404, "user not found")
    }

    return res.ststus(200).json(
        new ApiResponse(
            200,
            user.followers,
            "followers fetched successfully"
        )
    );
});

//Get followings
const getFollowings = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const user = User.findById(userId)
        .populate("following", "name profilePicture department semester")

    if (!user) {
        throw new ApiError(400, "user not found")
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            user.following,
            "Following list fetched successfully"
        )
    );

});

//search user
const searchUsers = asyncHandler(async (req, res) => {
    const { search } = req.query;

    if (!search || !search.trim()) {
        throw new ApiError(400, "Search querry is required")
    }

    const users = await User.find({
        $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { department: { $regex: search, $options: "i" } }
        ]
    }).select("name email department semester profilePicture")

    return res.status(200).json(
        new ApiResponse(
            200,
            users,
            "Users fetched successfully"
        )
    );
});

//get profile stats
const getProfileStats = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const user = await User.findById(userId).select(
        "followers following savedPost"
    )

    if (!user) {
        throw new ApiError(400, "user not found")
    }
    const totalPosts = await Post.countDocuments(
        { author: userId }
    )

    const totalFollowers = user.followers.length;
    const totalFollowings = user.following.length;
    const totalSavedPosts = user.savedPost.length;

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                totalFollowers,
                totalFollowings,
                totalSavedPosts
            },
            "Profile statistics fetched successfully"
        )
    )
});

// delete own account
const deleteOwnAccount = asyncHandler(async (req, res) => {
    const { password, confirmPassword } = req.body;

    // Validate passwords
    if (!password || !confirmPassword) {
        throw new ApiError(
            400,
            "Password and confirm password are required"
        );
    }

    if (password !== confirmPassword) {
        throw new ApiError(
            400,
            "Password and confirm password do not match"
        );
    }

    // Fetch user with password
    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.isDeleted) {
        throw new ApiError(400, "Account is already deactivated");
    }

    // Verify current password
    const isPasswordCorrect = await user.isPasswordCorrect(password);

    if (!isPasswordCorrect) {
        throw new ApiError(401, "Incorrect password");
    }

    // Calculate recovery deadline
    const deletedAt = new Date();

    const recoveryExpiresAt = new Date(
        deletedAt.getTime() + 30 * 24 * 60 * 60 * 1000
    );

    // Deactivate account
    user.isDeleted = true;
    user.deletedAt = deletedAt;
    user.recoveryExpiresAt = recoveryExpiresAt;

    await user.save();

    // Clear authentication cookie
    res.clearCookie("accessToken", cookieOption);

    return res.status(200).json(
        new ApiResponse(
            200,
            { recoveryExpiresAt },
            "Account deactivated successfully. You can recover it within 30 days."
        )
    );
});


export {
    getUserProfile,
    updateUserProfile,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowings,
    searchUsers,
    getProfileStats,
    deleteOwnAccount
};