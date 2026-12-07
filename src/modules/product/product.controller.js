import {
    getAllProductsService,
    getProductByIdService,
} from "./product.service.js";

// GET /api/products
export async function getProducts(req, res) {
    try {
        const { category, search } = req.query;
        const products = await getAllProductsService({ category, search });
        return res.status(200).json({ products });
    } catch (error) {
        console.error("Failed to fetch products:", error);
        return res.status(500).json({ message: "Failed to fetch products" });
    }
}

// GET /api/products/:id
export async function getProductById(req, res) {
    try {
        const product = await getProductByIdService(req.params.id);
        return res.status(200).json({ product });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ message: error.message });
        }

        console.error("Failed to fetch product:", error);
        return res.status(500).json({ message: "Failed to fetch product" });
    }
}
