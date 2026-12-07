import mongoose from "mongoose";
import Cart from "../../models/Cart.js";
import Product from "../../models/Product.js";

function createCartError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function formatCart(cart) {
    if (!cart) {
        return { items: [], totalAmount: 0 };
    }

    const items = [];
    let totalAmount = 0;

    for (const item of cart.items) {
        if (!item.product) continue;
        const p = item.product;
        totalAmount += Number(p.price || 0) * item.quantity;
        items.push({
            product: p._id,
            _id: p._id,
            name: p.name,
            image: p.image,
            price: p.price,
            stock: p.stock,
            category: p.category,
            quantity: item.quantity,
        });
    }

    return {
        _id: cart._id,
        user: cart.user,
        items,
        totalAmount: Number(totalAmount.toFixed(2)),
    };
}

async function loadPopulatedCart(userId) {
    const cart = await Cart.findOne({ user: userId }).populate(
        "items.product",
        "name image price stock category"
    );
    return formatCart(cart);
}

async function getOrCreateCartDoc(userId) {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
        cart = await Cart.create({ user: userId, items: [] });
    }
    return cart;
}

export async function getCartService(userId) {
    return loadPopulatedCart(userId);
}

export async function addToCartService({ userId, productId, quantity = 1 }) {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw createCartError("Invalid product ID", 400);
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
        throw createCartError("Quantity must be at least 1", 400);
    }

    const product = await Product.findById(productId);
    if (!product) {
        throw createCartError("Product not found", 404);
    }

    const cart = await getOrCreateCartDoc(userId);
    const existingIndex = cart.items.findIndex(
        (item) => String(item.product) === String(productId)
    );

    const nextQuantity =
        existingIndex >= 0 ? cart.items[existingIndex].quantity + qty : qty;

    if (product.stock < nextQuantity) {
        throw createCartError(
            `Only ${product.stock} unit(s) available for ${product.name}`,
            400
        );
    }

    if (existingIndex >= 0) {
        cart.items[existingIndex].quantity = nextQuantity;
    } else {
        cart.items.push({ product: product._id, quantity: nextQuantity });
    }

    await cart.save();
    return loadPopulatedCart(userId);
}

export async function updateCartItemService({ userId, productId, quantity }) {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw createCartError("Invalid product ID", 400);
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty)) {
        throw createCartError("Quantity must be a whole number", 400);
    }

    if (qty < 1) {
        return removeFromCartService({ userId, productId });
    }

    const product = await Product.findById(productId);
    if (!product) {
        throw createCartError("Product not found", 404);
    }

    if (product.stock < qty) {
        throw createCartError(
            `Only ${product.stock} unit(s) available for ${product.name}`,
            400
        );
    }

    const cart = await getOrCreateCartDoc(userId);
    const existing = cart.items.find(
        (item) => String(item.product) === String(productId)
    );

    if (!existing) {
        cart.items.push({ product: product._id, quantity: qty });
    } else {
        existing.quantity = qty;
    }

    await cart.save();
    return loadPopulatedCart(userId);
}

export async function removeFromCartService({ userId, productId }) {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw createCartError("Invalid product ID", 400);
    }

    await Cart.findOneAndUpdate(
        { user: userId },
        { $pull: { items: { product: productId } } }
    );

    return loadPopulatedCart(userId);
}

export async function clearCartService(userId) {
    await Cart.findOneAndUpdate(
        { user: userId },
        { $set: { items: [] } }
    );
    return { items: [], totalAmount: 0 };
}

export async function syncCartService({ userId, items = [] }) {
    if (!Array.isArray(items) || items.length === 0) {
        return loadPopulatedCart(userId);
    }

    const cart = await getOrCreateCartDoc(userId);

    for (const rawItem of items) {
        const productId = String(
            rawItem?.productId || rawItem?.product || rawItem?._id || rawItem?.id || ""
        );
        const qty = Number(rawItem?.quantity || 1);

        if (
            !mongoose.Types.ObjectId.isValid(productId) ||
            !Number.isInteger(qty) ||
            qty < 1
        ) {
            continue;
        }

        const product = await Product.findById(productId);
        if (!product || product.stock < 1) continue;

        const existing = cart.items.find(
            (item) => String(item.product) === productId
        );
        const mergedQty = Math.min(
            (existing ? existing.quantity : 0) + qty,
            product.stock
        );

        if (existing) {
            existing.quantity = mergedQty;
        } else {
            cart.items.push({ product: product._id, quantity: mergedQty });
        }
    }

    await cart.save();
    return loadPopulatedCart(userId);
}
