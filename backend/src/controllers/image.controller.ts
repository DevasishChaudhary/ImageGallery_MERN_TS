import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import {
  createImage as createImageService,
  getImages as getImagesService,
  getMyImages as getMyImagesService,
  deleteImage as deleteImageService,
  toggleLike as toggleLikeService,
  toggleSave as toggleSaveService,
  getSavedImages as getSavedImagesService,
  getImageById as getImageByIdService,
} from "../services/image.service";
import { deleteCommentsByImage } from "../services/comment.service";
import type { IImage } from "../models/Image.model";
import type { IApiResponse } from "../types/api.types";
import type { ICreateImageData, IImageFilters } from "../types/image.types";

// what the user types in the upload form.
// Pick = take only these fields from ICreateImageData
// (filename comes from multer and userId from the token, so they are not in the body)
type UploadBody = Pick<ICreateImageData, "title" | "category">;

// the list the service returns: images + uploader's name + commentCount
// (home feed, my images and saved images all return this same shape)
type ImageList = Awaited<ReturnType<typeof getImagesService>>;

// ─────────────────────────────────────────────────────
// UPLOAD IMAGE: POST /api/images (protected)
// multer has already saved the file before this runs
// ─────────────────────────────────────────────────────
export const uploadImage = async (
  req: Request<{}, {}, UploadBody>,
  res: Response<IApiResponse<IImage>>
): Promise<void> => {
  try {
    // 1. multer puts the saved file info on req.file.
    // its type is "File | undefined", so after this check TypeScript knows it exists
    if (!req.file) {
      res.status(400).json({ success: false, message: "Please select an image" });
      return;                               // return alone, because the function is Promise<void>
    }

    // 2. text fields come from req.body, the user comes from the protects middleware
    const userId = req.user!.userId;
    const { title, category } = req.body;

    // 3. save the details in MongoDB
    const image = await createImageService({
      title,
      category,
      filename: req.file.filename,
      userId,
    });

    // 4. send the response
    res.status(201).json({
      success: true,
      message: "Image is uploaded successfully",
      data: image,
    });
  } catch (error) {
    // the database save failed, so remove the file multer just saved
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }

    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// GET IMAGES (home feed): GET /api/images?search=sun&category=nature (protected)
// Request has a 4th type: the query (the values after "?" in the URL)
// Request<URL params, response body, request body, query>
// ─────────────────────────────────────────────────────
export const getImages = async (
  req: Request<{}, {}, {}, IImageFilters>,
  res: Response<IApiResponse<ImageList>>
): Promise<void> => {
  try {
    const { search, category } = req.query;   // each one is string | undefined

    const images = await getImagesService({ search, category });

    res.status(200).json({
      success: true,
      message: "Images fetched successfully",
      data: images,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// GET MY IMAGES (profile page): GET /api/images/mine (protected)
// ─────────────────────────────────────────────────────
export const getMyImages = async (
  req: Request,
  res: Response<IApiResponse<ImageList>>
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const images = await getMyImagesService(userId);

    res.status(200).json({
      success: true,
      message: "Your images fetched successfully",
      data: images,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// DELETE IMAGE: DELETE /api/images/:id (protected)
// ─────────────────────────────────────────────────────
export const deleteImage = async (
  req: Request<{ id: string }>,
  res: Response<IApiResponse>
): Promise<void> => {
  try {
    const { id } = req.params;              // image id from the URL
    const userId = req.user!.userId;        // logged in user

    // 1. delete the record (only works if I am the owner)
    const image = await deleteImageService({ id, userId });

    // 2. delete all comments of this image
    await deleteCommentsByImage(id);

    // 3. delete the real picture file from uploads
    const filePath = path.join("uploads", image.filename);
    fs.unlink(filePath, () => {});

    res.status(200).json({ success: true, message: "Image deleted successfully" });
  } catch (error) {
    res.status(404).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// LIKE / UNLIKE: POST /api/images/:id/like (protected)
// ─────────────────────────────────────────────────────
export const likeImage = async (
  req: Request<{ id: string }>,
  res: Response<IApiResponse<IImage>>
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    // the service calls it "imageId", so we pass our id under that name
    const image = await toggleLikeService({ imageId: id, userId });

    res.status(200).json({ success: true, message: "Like updated", data: image });
  } catch (error) {
    res.status(404).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// SAVE / UNSAVE: POST /api/images/:id/save (protected)
// ─────────────────────────────────────────────────────
export const saveImage = async (
  req: Request<{ id: string }>,
  res: Response<IApiResponse<IImage>>
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const image = await toggleSaveService({ imageId: id, userId });

    res.status(200).json({ success: true, message: "Save updated", data: image });
  } catch (error) {
    res.status(404).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// GET MY SAVED IMAGES: GET /api/images/saved (protected)
// ─────────────────────────────────────────────────────
export const getSavedImages = async (
  req: Request,
  res: Response<IApiResponse<ImageList>>
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const images = await getSavedImagesService(userId);

    res.status(200).json({
      success: true,
      message: "Saved images fetched successfully",
      data: images,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// DOWNLOAD: GET /api/images/:id/download (protected)
// on success this sends the FILE; IApiResponse is only used for the error
// ─────────────────────────────────────────────────────
export const downloadImage = async (
  req: Request<{ id: string }>,
  res: Response<IApiResponse>
): Promise<void> => {
  try {
    const { id } = req.params;

    // 1. find the image record
    const image = await getImageByIdService(id);

    // 2. full path of the real file on disk
    const filePath = path.resolve("uploads", image.filename);

    // 3. nice download name: title + original extension
    const extension = path.extname(image.filename);
    const downloadName = `${image.title}${extension}`;

    // 4. send the file as a download
    res.download(filePath, downloadName);
  } catch (error) {
    res.status(404).json({ success: false, message: (error as Error).message });
  }
};
