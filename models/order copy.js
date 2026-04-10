import mongoose, { Schema } from "mongoose";

// ✅ Sub-schema (IMPORTANT)
const OrderItemSchema = new Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",   // 🔥 MUST (ये missing है अभी तेरे में)
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // 🔥 THIS IS THE MAIN FIX
    items: [OrderItemSchema],

    deliveryDate: {
      type: Date,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      default: "Order Placed",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);