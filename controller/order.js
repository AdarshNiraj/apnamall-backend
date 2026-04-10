import Order from "../models/order.js";
import OrderItem from "../models/orderItem.js";
import Transaction from "../models/transaction.js";
import Razorpay from "razorpay";

// 🔥 Razorpay setup
const razorpay = new Razorpay({
  key_id: "rzp_test_SazBvjXCXuFEr6",
  key_secret: "UKTcZ1UptEdOkNaleog3DK97",
});

// ✅ CREATE TRANSACTION (Razorpay order)
export const createTransaction = async (req, res) => {
  try {
    const { amount } = req.body;

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    });

    res.json({
      success: true,
      key: "rzp_test_SazBvjXCXuFEr6",
      amount: order.amount,
      order_id: order.id,
    });

  } catch (error) {
    console.log("Transaction Error:", error);
    res.status(500).json({ success: false });
  }
};


// ✅ CREATE ORDER + ITEMS + TRANSACTION
export const createOrder = async (req, res) => {
  try {
    const {
      userId,
      cartItems,
      address,
      deliveryDate,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
    } = req.body;

    console.log("SAVE USER:", userId);
    console.log("CART:", cartItems);

    // 🔥 ORDER SAVE
    const order = await Order.create({
      user: userId,
      address,
      deliveryDate,
    });

    // 🔥 ORDER ITEMS SAVE
    await Promise.all(
      cartItems.map(async (item) => {
        await OrderItem.create({
          order: order._id,
          product: item._id,
          quantity: item.quantity,
        });
      })
    );

    // 🔥 TRANSACTION SAVE (FIXED STATUS)
    await Transaction.create({
      user: userId,
      order: order._id,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      signature: razorpay_signature,
      amount: 0,
      status: "Success", // ✅ FIX (NOT "success")
    });

    res.json({
      success: true,
      order,
    });

  } catch (error) {
    console.log("Order Error:", error);
    res.status(500).json({ success: false });
  }
};


// ✅ GET ORDERS WITH ITEMS
export const getOrdersByUserId = async (req, res) => {
  try {
    const userId = req.params.userId;

    console.log("FIND USER:", userId);

    const orders = await Order.find({ user: userId }).lean();

    const finalOrders = await Promise.all(
      orders.map(async (order) => {
        const items = await OrderItem.find({ order: order._id })
          .populate("product");

        return {
          ...order,
          items: items,
        };
      })
    );

    console.log("FINAL ORDERS:", finalOrders);

    res.json(finalOrders);

  } catch (error) {
    console.log("Fetch Error:", error);
    res.status(500).json({ message: "Fetch error" });
  }
};