import Comment, { IComment } from "../models/Comment.model";
import Image from "../models/Image.model";
import type {
  IAddCommentData,
  IDeleteCommentData,
  ICommentAuthor,
} from "../types/comment.types";

// ─────────────────────────────────────────────────────
// ADD COMMENT
// ─────────────────────────────────────────────────────
export const addComment = async ({ imageId, userId, text }: IAddCommentData) => {
  // make sure the image exists before commenting on it
  const image = await Image.findById(imageId);
  if (!image) {
    throw new Error("Image not found");
  }

  const comment = await Comment.create({ imageId, userId, text });

  // return it with the author's name so the frontend can show it right away
  return await comment.populate<{ userId: ICommentAuthor }>("userId", "name");
};

// ─────────────────────────────────────────────────────
// GET COMMENTS OF ONE IMAGE
// ─────────────────────────────────────────────────────
export const getComments = async (imageId: string) => {
  const comments = await Comment.find({ imageId })
    .populate<{ userId: ICommentAuthor }>("userId", "name")
    .sort({ createdAt: -1 })    // newest first
    .lean();

  return comments;
};

// ─────────────────────────────────────────────────────
// DELETE ONE COMMENT (only the person who wrote it)
// ─────────────────────────────────────────────────────
export const deleteComment = async ({ commentId, userId }: IDeleteCommentData): Promise<IComment> => {
  const comment = await Comment.findOneAndDelete({ _id: commentId, userId });

  if (!comment) {
    throw new Error("Comment not found");
  }

  return comment;
};

// ─────────────────────────────────────────────────────
// DELETE ALL COMMENTS OF AN IMAGE (used when the image is deleted)
// ─────────────────────────────────────────────────────
export const deleteCommentsByImage = async (imageId: string): Promise<void> => {
  await Comment.deleteMany({ imageId });
};