import Razorpay from "razorpay";
import crypto from "crypto";
import mongoose from "mongoose";
import Order from "../models/order.js";
import Transaction from "../models/transaction.js";

// 👉 1. Create Razorpay order
export const createTransaction = async (req, res) => {
  try {
    const { amount, userId } = req.body;

    console.log("👉 Incoming Data:", { amount, userId });

    if (!amount || !userId) {
      return res.status(400).json({
        success: false,
        message: "Amount and user id required",
      });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZOR_PAY_KEY_ID,
      key_secret: process.env.RAZOR_PAY_SECRET,
    });

    const options = {
      amount: amount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    return res.status(201).json({
      success: true,
      key: process.env.RAZOR_PAY_KEY_ID,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      order_id: razorpayOrder.id,
    });

  } catch (error) {
    console.log("❌ FULL ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 👉 2. Verify payment + save order
export const createOrder = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      cartItems,
      deliveryDate,
      address,
    } = req.body;

    console.log("👉 Payment Data:", req.body);
    console.log("🔥 USER ID RECEIVED:", userId);

    const key_secret = process.env.RAZOR_PAY_SECRET;

    const generated_signature = crypto
      .createHmac("sha256", key_secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    console.log("👉 Generated:", generated_signature);
    console.log("👉 Received:", razorpay_signature);

    // ❌ signature mismatch
    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid signature",
      });
    }

    // ✅ IMPORTANT FIX (NO ObjectId conversion)
    const order = await Order.create({
      user: userId,   // 🔥 FIXED
      address,
      deliveryDate,
      items: cartItems.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      })),
      status: "Order Placed",
    });

    await Transaction.create({
      user: userId,   // 🔥 FIXED
      order: order._id,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      status: "Success",
      amount: cartItems.reduce(
        (total, item) => total + item.quantity * item.price,
        0
      ),
    });

    return res.json({
      success: true,
      message: "Order created",
    });

  } catch (error) {
    console.log("❌ ORDER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 👉 3. Get orders by user (🔥 FINAL FIX)
export const getOrdersByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    console.log("🔥 FETCH USER ID:", userId);

    const orders = await Order.find({ user: userId })   // 🔥 FIXED
      .populate("items.product", "name price image_uri ar_uri")
      .sort({ createdAt: -1 });

    console.log("🔥 FOUND ORDERS:", orders);

    return res.json({
      success: true,
      orders: orders || [],
    });

  } catch (error) {
    console.log("❌ FETCH ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export { createTransaction, createOrder, getOrdersByUserId };