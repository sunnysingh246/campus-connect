import { Router } from "express"

import {
    getNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification
} from "../controllers/notification.controller.js"

import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()


//Get all notification
router.get("/", verifyJWT, getNotification);

//Mark one notification as read
router.patch("/:notificationId/read", verifyJWT, markAsRead);

//mark all notification as read
router.patch("read-all", verifyJWT, markAllAsRead);

//Delete a notification
router.delete("/:notificationId".verifyJWT, deleteNotification);


export default router