import express from "express";
import {
    getCart,
    addToCart,
    syncCart,
    updateCartItem,
    removeFromCart,
    clearCart,
} from "./cart.controller.js";
import { protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getCart);
router.post("/", addToCart);
router.post("/sync", syncCart);
router.patch("/:productId", updateCartItem);
router.delete("/:productId", removeFromCart);
router.delete("/", clearCart);

export default router;
