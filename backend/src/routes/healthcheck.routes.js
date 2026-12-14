import { Router } from "express";
import mongoose from "mongoose";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/apiResponse.js";

const router = Router()

router.get("/", asyncHandler(async (req, res) => {
    const dbStatus = mongoose.connection.readyState;

    if (dbStatus !== 1) {
        return res.status(500).json({
            success: false,
            message: "Database is not connected."
        });
    }

    return res.status(200).json(
        new ApiResponse(
            200, {
            server: "Running",
            database: "connected"
        },
            "Campus is healthy"
        )
    );
}))

export default router;