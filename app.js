import dotenv from "dotenv";
import express from "express";
import cors from "cors";   // ✅ ADD
import connectDB from "./config/connect.js";
import userRoutes from "./routes/user.js";
import categoryRoutes from "./routes/category.js";
import productRoutes from "./routes/product.js";
import orderRoutes from "./routes/order.js";
import { buildAdminJS } from "./config/setup.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors()); // ✅ ADD
app.use(express.json());

// ✅ Test route
app.get("/", (req, res) => {
  res.send("API Working ✅");
});

// Routes
app.use("/user", userRoutes);
app.use("/category", categoryRoutes);
app.use("/product", productRoutes);
app.use("/order", orderRoutes);

const start = async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    await buildAdminJS(app);

    app.listen({ port: PORT, host: "0.0.0.0" }, (err) => {
      if (err) {
        console.log(err);
      } else {
        console.log(`Server running on http://localhost:${PORT}`);
      }
    });

  } catch (error) {
    console.log("Error Starting Server ->", error);
  }
};

start();