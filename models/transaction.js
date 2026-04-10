import mongoose, { Schema } from "mongoose";

const TransactionSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true
    },

    paymentId: {
      type: String,
      required: true
    },

    orderId: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["Success", "Failed", "Pending"],
      required: true
    },

    amount: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true   // automatically adds createdAt & updatedAt
  }
);

const Transaction = mongoose.model("Transaction", TransactionSchema);

export default Transaction;
