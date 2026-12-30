import mongoose, { Schema, Document, Types } from "mongoose";
import { CATEGORIES } from "../constants/categories";
import type { Category } from "../constants/categories";

export interface IImage extends Document<Types.ObjectId> {
  title: string;
  category: Category;               // only "nature" | "food" | ... not any string
  filename: string;                 // name of the file saved in /uploads
  userId: Types.ObjectId;           // who uploaded it
  likes: Types.ObjectId[];          // ids of users who liked it
  savedBy: Types.ObjectId[];        // ids of users who saved it
  createdAt: Date;
  updatedAt: Date;
}

const ImageSchema = new Schema<IImage>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: CATEGORIES,             // only values from the list are accepted
      required: [true, "Category is required"],
      default: "others",
    },
    filename: {
      type: String,
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    savedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.model<IImage>("Image", ImageSchema);