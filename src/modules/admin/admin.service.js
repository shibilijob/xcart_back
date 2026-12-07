import mongoose from "mongoose";
import User from "../../models/User.js";
import Product from "../../models/Product.js";
import Order from "../../models/Order.js";
import Cart from "../../models/Cart.js";
import { loginUserService } from "../user/auth/auth.service.js";

function createAdminError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

export async function adminLoginService({ email, password }) {
    const result = await loginUserService({ email, password });
    if (result.user?.role !== "admin") {
        throw createAdminError(
            "Access denied. Admin privileges required.",
            403
        );
    }
    return result;
}

export async function getAllUsersService() {
    return User.find().select("-password").sort({ createdAt: -1 });
}

export async function updateUserStatusService({
    targetUserId,
    currentAdminId,
    status,
}) {
    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
        throw createAdminError("Invalid user ID", 400);
    }

    if (status !== "active" && status !== "blocked") {
        throw createAdminError("Invalid status value", 400);
    }

    if (String(targetUserId) === String(currentAdminId)) {
        throw createAdminError("You cannot block your own admin account", 400);
    }

    const user = await User.findByIdAndUpdate(
        targetUserId,
        { $set: { status } },
        { new: true }
    ).select("-password");

    if (!user) {
        throw createAdminError("User not found", 404);
    }

    return user;
}

export async function getAdminProductsService() {
    return Product.find().sort({ createdAt: -1 });
}

export async function createProductService({
    name,
    description,
    price,
    stock,
    image,
    category,
}) {
    return Product.create({
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        stock: Number(stock),
        image: image.trim(),
        category: category.trim(),
    });
}

export async function updateProductService(productId, updates) {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw createAdminError("Invalid product ID", 400);
    }

    const product = await Product.findByIdAndUpdate(
        productId,
        {
            $set: {
                name: updates.name.trim(),
                description: updates.description.trim(),
                price: Number(updates.price),
                stock: Number(updates.stock),
                image: updates.image.trim(),
                category: updates.category.trim(),
            },
        },
        { new: true, runValidators: true }
    );

    if (!product) {
        throw createAdminError("Product not found", 404);
    }

    return product;
}

export async function deleteProductService(productId) {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw createAdminError("Invalid product ID", 400);
    }

    const deleted = await Product.findByIdAndDelete(productId);
    if (!deleted) {
        throw createAdminError("Product not found", 404);
    }

    // Remove deleted product references from user carts
    await Cart.updateMany({}, { $pull: { items: { product: deleted._id } } });

    return deleted;
}

export async function getAllOrdersService() {
    return Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 });
}

const ALLOWED_ORDER_STATUSES = new Set([
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
]);

export async function updateOrderStatusService({ orderId, status }) {
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        throw createAdminError("Invalid order ID", 400);
    }

    if (!ALLOWED_ORDER_STATUSES.has(status)) {
        throw createAdminError("Invalid order status", 400);
    }

    const order = await Order.findById(orderId);
    if (!order) {
        throw createAdminError("Order not found", 404);
    }

    const previousStatus = order.status;
    if (previousStatus === status) {
        return order.populate("user", "name email");
    }

    // Restore stock when transitioning into Cancelled; deduct again if un-cancelled
    if (previousStatus !== "Cancelled" && status === "Cancelled") {
        await Promise.all(
            order.items.map((item) =>
                Product.findByIdAndUpdate(item.product, {
                    $inc: { stock: item.quantity },
                })
            )
        );
    } else if (previousStatus === "Cancelled" && status !== "Cancelled") {
        for (const item of order.items) {
            const updated = await Product.findOneAndUpdate(
                { _id: item.product, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } }
            );
            if (!updated) {
                throw createAdminError(
                    `Insufficient stock to reactivate order item: ${item.name}`,
                    400
                );
            }
        }
    }

    order.status = status;
    await order.save();

    return order.populate("user", "name email");
}
