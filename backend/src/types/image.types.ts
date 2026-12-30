import type { Types } from "mongoose";
import type { Category } from "../constants/categories";

// data the service needs to save a new image
export interface ICreateImageData {
  title: string;
  category: Category;     // only the allowed words
  filename: string;       // name multer gave the saved file
  userId: string;         // who uploaded it
}

// the optional filters from the URL (?search=sun&category=nature)
export interface IImageFilters {
  search?: string;        // "?" means optional
  category?: string;      // "all" is allowed here, so it's a plain string
}

// used by like and save
export interface IToggleData {
  imageId: string;
  userId: string;
}

// used by delete
export interface IDeleteImageData {
  id: string;
  userId: string;
}

// the uploader's info after populate("userId", "name")
export interface IImageOwner {
  _id: Types.ObjectId;
  name: string;
}