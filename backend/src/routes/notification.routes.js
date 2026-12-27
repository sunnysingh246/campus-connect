import { Router } from "express"

import {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getUnreadNotificationCount
} from "../controllers/notification.controller.js"

import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()


//Get all notification
router.get("/", verifyJWT, getNotifications);

//Mark one notification as read
router.patch("/:notificationId/read", verifyJWT, markAsRead);

//mark all notification as read
router.patch("read-all", verifyJWT, markAllAsRead);

//Delete a notification
router.delete("/:notificationId".verifyJWT, deleteNotification);

//unread notificaton count 
router.get("/unread-count", verifyJWT, getUnreadNotificationCount);


export default router;