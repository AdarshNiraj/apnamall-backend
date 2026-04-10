import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/connect.js";
import Product from "./models/product.js";
import Category from "./models/category.js";
import { categoriesData, productData } from "./seedData.js";

dotenv.config();

async function seedDatabase() {
  try {
    // ✅ DB connect
    await connectDB(process.env.MONGODB_URI);
    console.log("MongoDB Connected ✅");

    // ✅ Purana data delete
    await Product.deleteMany({});
    await Category.deleteMany({});

    // ✅ Categories insert
    const categoryDocs = await Category.insertMany(categoriesData);

    // ✅ FIXED: reduce me {} add kiya
  const categoryMap = categoryDocs.reduce((map, category) => {
  map[category.name.toLowerCase().trim()] = category._id;
  return map;
}, {});

    // ✅ Products me ObjectId set
const productWithCategoryIds = productData.map((product) => ({
  ...product,
  category: categoryMap[product.category.toLowerCase().trim()],
}));

    // ✅ Products insert
    await Product.insertMany(productWithCategoryIds);

    console.log("Database Seeded Successfully 🚀");
  } catch (error) {
    console.error("Error Seeding database:", error);
  } finally {
    await mongoose.connection.close();
    console.log("DB Connection Closed 🔒");
  }
}

seedDatabase();