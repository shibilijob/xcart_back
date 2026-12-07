import {
    adminLoginService,
    getAllUsersService,
    updateUserStatusService,
    getAdminProductsService,
    createProductService,
    updateProductService,
    deleteProductService,
    getAllOrdersService,
    updateOrderStatusService,
} from "./admin.service.js";
import { setAuthCookies } from "../../utils/token.js";

function handleAdminError(res, error, fallbackMessage) {
    if (error.statusCode) {
        return res.status(error.statusCode).json({ message: error.message });
    }

    console.error(`${fallbackMessage}:`, error);
    return res.status(500).json({ message: fallbackMessage });
}

function validateProductBody(body) {
    const { name, description, price, stock, image, category } = body || {};

    if (
        typeof name !== "string" ||
        typeof description !== "string" ||
        typeof image !== "string" ||
        typeof category !== "string" ||
        !name.trim() ||
        !description.trim() ||
        !image.trim() ||
        !category.trim()
    ) {
        return "Name, description, image, and category are required";
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return "Price must be a valid non-negative number";
    }

    if (!Number.isInteger(numericStock) || numericStock < 0) {
        return "Stock must be a valid non-negative whole number";
    }

    return null;
}

// POST /api/admin/login
export async function adminLogin(req, res) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res
                .status(400)
                .json({ message: "Email and password are required" });
        }

        const { accessToken, refreshToken, user } = await adminLoginService({
            email: email.trim().toLowerCase(),
            password,
        });

        setAuthCookies(res, { accessToken, refreshToken });

        return res.status(200).json({
            message: "Admin login successful",
            user,
        });
    } catch (error) {
        return handleAdminError(res, error, "Admin login failed");
    }
}

// GET /api/admin/users
export async function getAllUsers(_req, res) {
    try {
        const users = await getAllUsersService();
        return res.status(200).json({ users });
    } catch (error) {
        return handleAdminError(res, error, "Failed to fetch users");
    }
}

// PATCH /api/admin/users/:id/status
export async function updateUserStatus(req, res) {
    try {
        const user = await updateUserStatusService({
            targetUserId: req.params.id,
            currentAdminId: req.user._id,
            status: req.body?.status,
        });

        return res.status(200).json({
            message: "User status updated",
            user,
        });
    } catch (error) {
        return handleAdminError(res, error, "Failed to update user status");
    }
}

// GET /api/admin/products
export async function getAdminProducts(_req, res) {
    try {
        const products = await getAdminProductsService();
        return res.status(200).json({ products });
    } catch (error) {
        return handleAdminError(res, error, "Failed to fetch products");
    }
}

// POST /api/admin/products
export async function createProduct(req, res) {
    try {
        const validationError = validateProductBody(req.body);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const product = await createProductService(req.body);
        return res.status(201).json({
            message: "Product created successfully",
            product,
        });
    } catch (error) {
        return handleAdminError(res, error, "Failed to create product");
    }
}

// PUT /api/admin/products/:id
export async function updateProduct(req, res) {
    try {
        const validationError = validateProductBody(req.body);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const product = await updateProductService(req.params.id, req.body);
        return res.status(200).json({
            message: "Product updated successfully",
            product,
        });
    } catch (error) {
        return handleAdminError(res, error, "Failed to update product");
    }
}

// DELETE /api/admin/products/:id
export async function deleteProduct(req, res) {
    try {
        await deleteProductService(req.params.id);
        return res.status(200).json({
            message: "Product deleted successfully",
        });
    } catch (error) {
        return handleAdminError(res, error, "Failed to delete product");
    }
}

// GET /api/admin/orders
export async function getAllOrders(_req, res) {
    try {
        const orders = await getAllOrdersService();
        return res.status(200).json({ orders });
    } catch (error) {
        return handleAdminError(res, error, "Failed to fetch orders");
    }
}

// PATCH /api/admin/orders/:id/status
export async function updateOrderStatus(req, res) {
    try {
        const order = await updateOrderStatusService({
            orderId: req.params.id,
            status: req.body?.status,
        });

        return res.status(200).json({
            message: "Order status updated",
            order,
        });
    } catch (error) {
        return handleAdminError(res, error, "Failed to update order status");
    }
}
