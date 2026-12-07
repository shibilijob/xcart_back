import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";

dotenv.config();

const products = [
    // --- CATEGORY 1: Electronics (5 Products) ---
    {
        name: "Wireless Noise-Canceling Headphones",
        description:
            "Over-ear Bluetooth headphones with active noise cancellation, 30-hour battery life, and deep bass.",
        price: 199.99,
        stock: 45,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
        category: "Electronics",
    },
    {
        name: "Mechanical Gaming Keyboard",
        description:
            "RGB backlit mechanical keyboard with tactile switches, aluminum frame, and detachable USB-C cable.",
        price: 89.5,
        stock: 60,
        image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80",
        category: "Electronics",
    },
    {
        name: "4K Ultra HD Smart Monitor 27-Inch",
        description:
            "IPS display with HDR10 support, ultra-thin bezels, and built-in USB-C hub for productivity.",
        price: 349.0,
        stock: 20,
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80",
        category: "Electronics",
    },
    {
        name: "Portable Bluetooth Speaker",
        description:
            "Waterproof IPX7 outdoor wireless speaker with 360-degree surround sound and 12-hour playtime.",
        price: 59.99,
        stock: 85,
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80",
        category: "Electronics",
    },
    {
        name: "Ergonomic Wireless Mouse",
        description:
            "Contoured vertical wireless mouse designed to reduce wrist strain with adjustable DPI settings.",
        price: 39.99,
        stock: 110,
        image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80",
        category: "Electronics",
    },

    // --- CATEGORY 2: Clothing (5 Products) ---
    {
        name: "Classic Heavyweight Cotton T-Shirt",
        description:
            "100% organic combed cotton crew-neck t-shirt with a relaxed fit and pre-shrunk fabric.",
        price: 24.99,
        stock: 150,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
        category: "Clothing",
    },
    {
        name: "Slim Fit Selvedge Denim Jeans",
        description:
            "Durable raw indigo denim jeans crafted with subtle stretch for all-day comfort.",
        price: 79.0,
        stock: 65,
        image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80",
        category: "Clothing",
    },
    {
        name: "Water-Resistant Windbreaker Jacket",
        description:
            "Lightweight breathable shell jacket with adjustable hood and zippered pockets for unpredictable weather.",
        price: 68.5,
        stock: 40,
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80",
        category: "Clothing",
    },
    {
        name: "Merino Wool Knit Sweater",
        description:
            "Soft, temperature-regulating fine merino wool pullover suitable for layering in cool seasons.",
        price: 95.0,
        stock: 35,
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
        category: "Clothing",
    },
    {
        name: "Everyday Canvas Sneakers",
        description:
            "Low-top minimalist canvas shoes with vulcanized rubber soles and cushioned insoles.",
        price: 54.99,
        stock: 90,
        image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80",
        category: "Clothing",
    },

    // --- CATEGORY 3: Home & Kitchen (5 Products) ---
    {
        name: "Pour-Over Glass Coffee Maker",
        description:
            "Borosilicate glass carafe with reusable stainless steel mesh filter for rich, clean coffee extraction.",
        price: 32.0,
        stock: 75,
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80",
        category: "Home & Kitchen",
    },
    {
        name: "Enameled Cast Iron Dutch Oven 6-Quart",
        description:
            "Heavy-duty cast iron pot with chip-resistant enamel coating for slow cooking, braising, and baking.",
        price: 119.99,
        stock: 30,
        image: "https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?w=800&q=80",
        category: "Home & Kitchen",
    },
    {
        name: "Bamboo Cutting Board Set (3-Piece)",
        description:
            "Eco-friendly, knife-friendly organic bamboo boards with deep juice grooves and side handles.",
        price: 29.99,
        stock: 100,
        image: "https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=800&q=80",
        category: "Home & Kitchen",
    },
    {
        name: "Minimalist Ceramic Table Lamp",
        description:
            "Matte stoneware base paired with a warm linen drum shade, ideal for bedside tables or desks.",
        price: 48.0,
        stock: 50,
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
        category: "Home & Kitchen",
    },
    {
        name: "Digital Kitchen Food Scale",
        description:
            "High-precision stainless steel scale measuring up to 11 lbs in grams, ounces, and milliliters.",
        price: 18.99,
        stock: 120,
        image: "https://images.unsplash.com/photo-1591462391994-cb7614f54c43?w=800&q=80",
        category: "Home & Kitchen",
    },

    // --- CATEGORY 4: Books (5 Products) ---
    {
        name: "Clean Code: A Handbook of Agile Software Craftsmanship",
        description:
            "Essential guide by Robert C. Martin on writing readable, maintainable, and scalable software.",
        price: 42.5,
        stock: 55,
        image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&q=80",
        category: "Books",
    },
    {
        name: "The Pragmatic Programmer (20th Anniversary Edition)",
        description:
            "Timeless lessons and practical advice for modern software developers from journeyman to master.",
        price: 49.99,
        stock: 40,
        image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
        category: "Books",
    },
    {
        name: "Atomic Habits",
        description:
            "James Clear's proven framework for building good habits, breaking bad ones, and mastering tiny behaviors.",
        price: 21.0,
        stock: 200,
        image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=800&q=80",
        category: "Books",
    },
    {
        name: "Designing Data-Intensive Applications",
        description:
            "Comprehensive deep dive into the architecture of reliable, scalable, and maintainable distributed systems.",
        price: 54.0,
        stock: 35,
        image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80",
        category: "Books",
    },
    {
        name: "Dune (Deluxe Hardcover Edition)",
        description:
            "Frank Herbert's sci-fi masterpiece set on the desert planet Arrakis, featuring stained edges and custom endpapers.",
        price: 35.0,
        stock: 70,
        image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800&q=80",
        category: "Books",
    },
];

const seedDatabase = async () => {
    try {
        const mongoUri =
            process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ecommerce";
        await mongoose.connect(mongoUri);
        console.log("MongoDB connected for seeding...");

        await Product.deleteMany({});
        console.log("Cleared existing products.");

        const createdProducts = await Product.insertMany(products);
        console.log(
            `Successfully seeded ${createdProducts.length} products across 4 categories!`
        );

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
};

seedDatabase();
