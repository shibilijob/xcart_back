import {
    createOrderService,
    getMyOrdersService,
    cancelOrderService,
} from "./order.service.js";

const VALID_PAYMENT_METHODS = new Set(["COD", "UPI", "Card"]);

function handleOrderError(res, error, fallbackMessage) {
    if (error.statusCode) {
        return res.status(error.statusCode).json({ message: error.message });
    }

    console.error(`${fallbackMessage}:`, error);
    return res.status(500).json({ message: fallbackMessage });
}

// POST /api/orders
export async function createOrder(req, res) {
    try {
        const { items, shippingAddress, paymentMethod } = req.body || {};

        const requiredFields = [
            "fullName",
            "phone",
            "address",
            "city",
            "postalCode",
        ];
        const sanitizedAddress = {};

        for (const field of requiredFields) {
            const value = shippingAddress?.[field];
            if (typeof value !== "string" || !value.trim()) {
                return res.status(400).json({
                    message: "Complete shipping address is required",
                });
            }
            sanitizedAddress[field] = value.trim();
        }

        const method = VALID_PAYMENT_METHODS.has(paymentMethod)
            ? paymentMethod
            : "COD";

        const order = await createOrderService({
            userId: req.user._id,
            items,
            shippingAddress: sanitizedAddress,
            paymentMethod: method,
        });

        return res.status(201).json({
            message: "Order placed successfully",
            order,
        });
    } catch (error) {
        return handleOrderError(res, error, "Failed to place order");
    }
}

// GET /api/orders/my
export async function getMyOrders(req, res) {
    try {
        const orders = await getMyOrdersService(req.user._id);
        return res.status(200).json({ orders });
    } catch (error) {
        return handleOrderError(res, error, "Failed to fetch orders");
    }
}

// PATCH /api/orders/:id/cancel
export async function cancelOrder(req, res) {
    try {
        const order = await cancelOrderService({
            userId: req.user._id,
            orderId: req.params.id,
        });

        return res.status(200).json({
            message: "Order cancelled",
            order,
        });
    } catch (error) {
        return handleOrderError(res, error, "Failed to cancel order");
    }
}
