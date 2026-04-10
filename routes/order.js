import express from "express";
import {
  createTransaction,
  createOrder,
  getOrdersByUserId,
} from "../controller/order.js";

const router = express.Router();

router.post("/transaction", createTransaction);
router.post("/", createOrder);
router.get("/:userId", getOrdersByUserId);

export default router;

