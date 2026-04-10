import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config(); // 🔥 important

const deleteOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI); // ✅ correct

    await mongoose.connection.db.collection("orders").deleteMany({});

    console.log("🔥 All orders deleted");

    process.exit();
  } catch (error) {
    console.log("❌ Error:", error);
    process.exit(1);
  }
};

deleteOrders();