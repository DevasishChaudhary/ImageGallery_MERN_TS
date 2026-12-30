import type { Types } from "mongoose";

export interface IAddCommentData {
  imageId: string;
  userId: string;
  text: string;
}

export interface IDeleteCommentData {
  commentId: string;
  userId: string;
}

// the writer's info after populate("userId", "name")
export interface ICommentAuthor {
  _id: Types.ObjectId;
  name: string;
}