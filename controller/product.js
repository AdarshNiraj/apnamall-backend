import Product from "../models/product.js";
import mongoose from "mongoose";

export const getProductsByCategoryId = async (req, res) => {
  const { categoryId } = req.params;

  try {
    console.log("👉 PARAM ID:", categoryId);

    // ❗ safety check
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const products = await Product.find({
      category: new mongoose.Types.ObjectId(categoryId),
    });

    console.log("📦 PRODUCTS FOUND:", products.length);

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No products found for this category",
      });
    }

    res.status(200).json({
      success: true,
      products,
    });

  } catch (error) {
    console.log("❌ ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
