import { Types, QueryFilter } from "mongoose";
import Image, { IImage } from "../models/Image.model";
import Comment from "../models/Comment.model";
import type {
  ICreateImageData,
  IImageFilters,
  IToggleData,
  IDeleteImageData,
  IImageOwner,
} from "../types/image.types";

// ─────────────────────────────────────────────────────
// ADD COMMENT COUNTS (helper, not exported)
// takes a list of images and adds a commentCount to each one
// <T> is a generic: "whatever image shape comes in, the same shape + commentCount goes out"
// ─────────────────────────────────────────────────────
const addCommentCounts = async <T extends { _id: Types.ObjectId }>(
  images: T[]
): Promise<(T & { commentCount: number })[]> => {
  const ids = images.map((image) => image._id);

  // one query: count the comments of ALL these images, grouped by image
  const counts = await Comment.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { imageId: { $in: ids } } },
    { $group: { _id: "$imageId", count: { $sum: 1 } } },
  ]);

  // lookup table: { imageId: count }
  const countMap: Record<string, number> = {};
  counts.forEach((item) => {
    countMap[item._id.toString()] = item.count;
  });

  // attach the count to every image (0 if it has no comments)
  return images.map((image) => ({
    ...image,
    commentCount: countMap[image._id.toString()] || 0,
  }));
};

// ─────────────────────────────────────────────────────
// CREATE IMAGE
// ─────────────────────────────────────────────────────
export const createImage = async ({ title, category, filename, userId }: ICreateImageData): Promise<IImage> => {
  const image = await Image.create({ title, category, filename, userId });
  return image;
};

// ─────────────────────────────────────────────────────
// GET IMAGES (home feed): optional search + category filter
// ─────────────────────────────────────────────────────
export const getImages = async ({ search, category }: IImageFilters) => {
  const filter: QueryFilter<IImage> = {};

  // search by title (case-insensitive, partial match)
  if (search) {
    filter.title = { $regex: search, $options: "i" };
  }

  // filter by category ("all" means no filter)
  if (category && category !== "all") {
    filter.category = category as IImage["category"];
  }

  const images = await Image.find(filter)
    .populate<{ userId: IImageOwner }>("userId", "name")   // swap the id for { _id, name }
    .sort({ createdAt: -1 })                               // newest first
    .lean();                                               // plain objects (no Mongoose extras)

  return await addCommentCounts(images);
};

// ─────────────────────────────────────────────────────
// GET MY IMAGES (profile page)
// ─────────────────────────────────────────────────────
export const getMyImages = async (userId: string) => {
  const images = await Image.find({ userId })
    .populate<{ userId: IImageOwner }>("userId", "name")
    .sort({ createdAt: -1 })
    .lean();

  return await addCommentCounts(images);
};

// ─────────────────────────────────────────────────────
// GET SAVED IMAGES
// ─────────────────────────────────────────────────────
export const getSavedImages = async (userId: string) => {
  const images = await Image.find({ savedBy: userId })
    .populate<{ userId: IImageOwner }>("userId", "name")
    .sort({ createdAt: -1 })
    .lean();

  return await addCommentCounts(images);
};

// ─────────────────────────────────────────────────────
// DELETE IMAGE (only the owner)
// ─────────────────────────────────────────────────────
export const deleteImage = async ({ id, userId }: IDeleteImageData): Promise<IImage> => {
  const image = await Image.findOneAndDelete({ _id: id, userId });

  if (!image) {
    throw new Error("Image not found");
  }
  return image;   // the controller uses image.filename to delete the file
};

// ─────────────────────────────────────────────────────
// TOGGLE LIKE
// ─────────────────────────────────────────────────────
export const toggleLike = async ({ imageId, userId }: IToggleData): Promise<IImage> => {
  const image = await Image.findById(imageId);
  if (!image) {
    throw new Error("Image not found");
  }

  // ids in the array are ObjectIds, userId is a string, so compare as text
  const alreadyLiked = image.likes.some((id) => id.toString() === userId);

  const update = alreadyLiked
    ? { $pull: { likes: userId } }          // remove my id
    : { $addToSet: { likes: userId } };     // add my id (never twice)

  const updated = await Image.findByIdAndUpdate(imageId, update, { new: true });
  if (!updated) {
    throw new Error("Image not found");
  }
  return updated;
};

// ─────────────────────────────────────────────────────
// TOGGLE SAVE (same idea with savedBy)
// ─────────────────────────────────────────────────────
export const toggleSave = async ({ imageId, userId }: IToggleData): Promise<IImage> => {
  const image = await Image.findById(imageId);
  if (!image) {
    throw new Error("Image not found");
  }

  const alreadySaved = image.savedBy.some((id) => id.toString() === userId);

  const update = alreadySaved
    ? { $pull: { savedBy: userId } }
    : { $addToSet: { savedBy: userId } };

  const updated = await Image.findByIdAndUpdate(imageId, update, { new: true });
  if (!updated) {
    throw new Error("Image not found");
  }
  return updated;
};

// ─────────────────────────────────────────────────────
// GET ONE IMAGE BY ID (used by download)
// ─────────────────────────────────────────────────────
export const getImageById = async (id: string): Promise<IImage> => {
  const image = await Image.findById(id);
  if (!image) {
    throw new Error("Image not found");
  }
  return image;
};