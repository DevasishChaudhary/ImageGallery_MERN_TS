import mongoose, { Schema, Document, Types } from "mongoose";

export interface IComment extends Document<Types.ObjectId> {
  text: string;
  imageId: Types.ObjectId;          // which image it belongs to
  userId: Types.ObjectId;           // who wrote it
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    text: {
      type: String,
      required: [true, "Comment text is required"],
      trim: true,
      maxlength: [500, "Comment cannot be longer than 500 characters"],
    },
    imageId: {
      type: Schema.Types.ObjectId,
      ref: "Image",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IComment>("Comment", CommentSchema);