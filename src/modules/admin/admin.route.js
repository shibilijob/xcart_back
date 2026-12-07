import express from "express";
import {
    adminLogin,
    getAllUsers,
    updateUserStatus,
    getAdminProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getAllOrders,
    updateOrderStatus,
} from "./admin.controller.js";
import { protect, adminOnly } from "../../middleware/auth.middleware.js";

const router = express.Router();

// Public admin login endpoint (verifies role === "admin")
router.post("/login", adminLogin);

// Protected admin management endpoints
router.use(protect, adminOnly);

router.get("/users", getAllUsers);
router.patch("/users/:id/status", updateUserStatus);

router.get("/products", getAdminProducts);
router.post("/products", createProduct);
router.put("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);

router.get("/orders", getAllOrders);
router.patch("/orders/:id/status", updateOrderStatus);

export default router;
