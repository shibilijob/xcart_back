import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./src/config/db.js";
import authRoutes from "./src/modules/user/auth/auth.route.js";
import productRoutes from "./src/modules/product/product.route.js";
import orderRoutes from "./src/modules/order/order.route.js";
import cartRoutes from "./src/modules/cart/cart.route.js";
import adminRoutes from "./src/modules/admin/admin.route.js";

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
    cors({
        origin: CLIENT_URL,
        credentials: true,
    })
);
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/admin", adminRoutes);

app.use((_req, res) => {
    res.status(404).json({ message: "Route not found" });
});

async function startServer() {
    if (!process.env.MONGO_URI) {
        console.error("Missing MONGO_URI environment variable.");
        process.exit(1);
    }

    if (!process.env.JWT_SECRET) {
        console.error("Missing JWT_SECRET environment variable.");
        process.exit(1);
    }

    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on ${PORT}`);
    });
}

startServer();
