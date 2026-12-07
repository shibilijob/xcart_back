import mongoose from "mongoose";
import Order from "../../models/Order.js";
import Product from "../../models/Product.js";
import Cart from "../../models/Cart.js";

function createOrderError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

export async function createOrderService({
    userId,
    items,
    shippingAddress,
    paymentMethod,
}) {
    if (!Array.isArray(items) || items.length === 0) {
        throw createOrderError("Your cart is empty", 400);
    }

    // Aggregate quantities per product ID so duplicate entries are handled cleanly
    const quantityByProduct = new Map();
    for (const rawItem of items) {
        const productId = String(rawItem?.productId || rawItem?._id || rawItem?.id || "");
        const quantity = Number(rawItem?.quantity);

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            throw createOrderError("Invalid product in cart", 400);
        }
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw createOrderError("Quantity must be at least 1", 400);
        }

        quantityByProduct.set(
            productId,
            (quantityByProduct.get(productId) || 0) + quantity
        );
    }

    const productIds = Array.from(quantityByProduct.keys());
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    const orderItems = [];
    let totalAmount = 0;

    for (const [productId, quantity] of quantityByProduct.entries()) {
        const product = productMap.get(productId);
        if (!product) {
            throw createOrderError("One or more products no longer exist", 404);
        }
        if (product.stock < quantity) {
            throw createOrderError(
                `Insufficient stock for ${product.name}`,
                400
            );
        }

        orderItems.push({
            product: product._id,
            name: product.name,
            image: product.image,
            price: product.price,
            quantity,
        });
        totalAmount += product.price * quantity;
    }

    // Atomically decrement stock with rollback if a concurrent order exhausts stock
    const decremented = [];
    try {
        for (const item of orderItems) {
            const updated = await Product.findOneAndUpdate(
                { _id: item.product, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
                { new: true }
            );
            if (!updated) {
                throw createOrderError(
                    `Insufficient stock for ${item.name}`,
                    400
                );
            }
            decremented.push(item);
        }

        const order = await Order.create({
            user: userId,
            items: orderItems,
            shippingAddress,
            paymentMethod: paymentMethod || "COD",
            totalAmount: Number(totalAmount.toFixed(2)),
        });

        await Cart.findOneAndUpdate(
            { user: userId },
            { $set: { items: [] } }
        );

        return order;
    } catch (error) {
        await Promise.all(
            decremented.map((item) =>
                Product.findByIdAndUpdate(item.product, {
                    $inc: { stock: item.quantity },
                })
            )
        );
        throw error;
    }
}

export async function getMyOrdersService(userId) {
    return Order.find({ user: userId }).sort({ createdAt: -1 });
}

export async function cancelOrderService({ userId, orderId }) {
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        throw createOrderError("Invalid order ID", 400);
    }

    const order = await Order.findOne({ _id: orderId, user: userId });
    if (!order) {
        throw createOrderError("Order not found", 404);
    }

    if (order.status !== "Pending" && order.status !== "Processing") {
        throw createOrderError(
            `Cannot cancel an order that is ${order.status}`,
            400
        );
    }

    order.status = "Cancelled";
    await order.save();

    await Promise.all(
        order.items.map((item) =>
            Product.findByIdAndUpdate(item.product, {
                $inc: { stock: item.quantity },
            })
        )
    );

    return order;
}
