import express from "express";
import {
    createOrder,
    getMyOrders,
    cancelOrder,
} from "./order.controller.js";
import { protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createOrder);
router.get("/my", getMyOrders);
router.patch("/:id/cancel", cancelOrder);

export default router;
