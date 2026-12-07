import {
    getCartService,
    addToCartService,
    updateCartItemService,
    removeFromCartService,
    clearCartService,
    syncCartService,
} from "./cart.service.js";

function handleCartError(res, error, fallbackMessage) {
    if (error.statusCode) {
        return res.status(error.statusCode).json({ message: error.message });
    }

    console.error(`${fallbackMessage}:`, error);
    return res.status(500).json({ message: fallbackMessage });
}

// GET /api/cart
export async function getCart(req, res) {
    try {
        const cart = await getCartService(req.user._id);
        return res.status(200).json({ cart });
    } catch (error) {
        return handleCartError(res, error, "Failed to load cart");
    }
}

// POST /api/cart
export async function addToCart(req, res) {
    try {
        const { productId, quantity } = req.body || {};
        if (!productId) {
            return res.status(400).json({ message: "Product ID is required" });
        }

        const cart = await addToCartService({
            userId: req.user._id,
            productId,
            quantity,
        });

        return res.status(200).json({
            message: "Added to cart",
            cart,
        });
    } catch (error) {
        return handleCartError(res, error, "Failed to add item to cart");
    }
}

// POST /api/cart/sync
export async function syncCart(req, res) {
    try {
        const { items } = req.body || {};
        const cart = await syncCartService({
            userId: req.user._id,
            items,
        });

        return res.status(200).json({
            message: "Cart synced",
            cart,
        });
    } catch (error) {
        return handleCartError(res, error, "Failed to sync cart");
    }
}

// PATCH /api/cart/:productId
export async function updateCartItem(req, res) {
    try {
        const { quantity } = req.body || {};
        if (quantity === undefined) {
            return res.status(400).json({ message: "Quantity is required" });
        }

        const cart = await updateCartItemService({
            userId: req.user._id,
            productId: req.params.productId,
            quantity,
        });

        return res.status(200).json({
            message: "Cart updated",
            cart,
        });
    } catch (error) {
        return handleCartError(res, error, "Failed to update cart");
    }
}

// DELETE /api/cart/:productId
export async function removeFromCart(req, res) {
    try {
        const cart = await removeFromCartService({
            userId: req.user._id,
            productId: req.params.productId,
        });

        return res.status(200).json({
            message: "Item removed from cart",
            cart,
        });
    } catch (error) {
        return handleCartError(res, error, "Failed to remove item from cart");
    }
}

// DELETE /api/cart
export async function clearCart(req, res) {
    try {
        const cart = await clearCartService(req.user._id);
        return res.status(200).json({
            message: "Cart cleared",
            cart,
        });
    } catch (error) {
        return handleCartError(res, error, "Failed to clear cart");
    }
}
