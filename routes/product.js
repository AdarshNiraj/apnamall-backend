import express from "express";
import { getProductsByCategoryId } from "../controller/product.js";

const router = express.Router();

// ✅ param name MUST match
router.get("/category/:categoryId", getProductsByCategoryId);

export default router;