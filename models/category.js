import mongoose, { Schema } from "mongoose";

const CategorySchema = new Schema(
  {
    name: { 
      type: String, 
      required: true, 
      unique: true 
    },

    image_uri: { 
      type: String, 
      required: true 
    }
  },
  {
    timestamps: true  // automatically adds createdAt & updatedAt
  }
);

const Category = mongoose.model("Category", CategorySchema);

export default Category;
