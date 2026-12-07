import mongoose from "mongoose";
import Product from "../../models/Product.js";

export async function getAllProductsService({ category, search } = {}) {
    const filter = {};

    if (category && category !== "All") {
        filter.category = new RegExp(`^${category.trim()}$`, "i");
    }

    if (search && search.trim()) {
        const pattern = new RegExp(search.trim(), "i");
        filter.$or = [{ name: pattern }, { category: pattern }];
    }

    return Product.find(filter).sort({ createdAt: -1 });
}

export async function getProductByIdService(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        const error = new Error("Invalid product ID");
        error.statusCode = 400;
        throw error;
    }

    const product = await Product.findById(id);
    if (!product) {
        const error = new Error("Product not found");
        error.statusCode = 404;
        throw error;
    }

    return product;
}
