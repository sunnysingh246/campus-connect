import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";


const verifyJWT = asyncHandler(async (req, res, next) => {

    const authHeader = req.get("authorization");
    const bearerToken = typeof authHeader === "string" &&
        /^Bearer\s+/i.test(authHeader)
        ? authHeader.replace(/^Bearer\s+/i, "").trim()
        : null;
    const token = bearerToken || req.cookies?.accessToken;

    if (!token) {
        throw new ApiError(401, "Unauthorized request");
    }

    let decodedToken;

    try {

        decodedToken = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET
        );

    } catch (error) {

        throw new ApiError(401, "Invalid or expired token");

    }

    const user = await User.findById(decodedToken.id);


    if (!user) {
        throw new ApiError(401, "User no longer exists");
    }

    if (user.isDeleted) {
        throw new ApiError(403, "Your account is deactivated. Please recover your account.");
    }

    if (decodedToken.tokenVersion !== user.tokenVersion) {
        throw new ApiError(
            401,
            "Session expired. Please login again."
        );
    }
    req.user = user;

    next();

});


const authorizeRoles = (...roles) => {

    return (req, res, next) => {

        if (!req.user || !roles.includes(req.user.role)) {
            return next(
                new ApiError(403, "You don't have permission")
            );
        }

        next();

    };

};


export {
    verifyJWT,
    authorizeRoles
};