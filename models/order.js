import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    address: String,
    deliveryDate: Date,

    // ❌ REMOVE THIS COMPLETELY
    // items: [...]

    status: {
      type: String,
      default: "Order Placed",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);