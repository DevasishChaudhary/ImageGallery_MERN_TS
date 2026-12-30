import type { Category } from "../constants/categories";

// the person who uploaded the image
export interface IImageOwner {
  _id: string;
  name: string;
}

// one image in a LIST: home feed, my images and saved images
// ids and dates are strings here, because JSON has no ObjectId or Date type
export interface IImage {
  _id: string;
  title: string;
  category: Category;
  filename: string;                 // used to build the picture URL
  userId: IImageOwner | null;       // null if the uploader's account no longer exists
  likes: string[];                  // ids of users who liked it
  savedBy: string[];                // ids of users who saved it
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}

// one image after upload, like or save.
// the backend sends less here: userId is only the id, and there is no commentCount
// Omit = copy IImage without these fields, then "extends" lets us add userId again as a string
export interface IImageBasic extends Omit<IImage, "userId" | "commentCount"> {
  userId: string;
}

// the filters of the home feed (?search=sun&category=nature)
export interface IImageFilters {
  search?: string;
  category?: Category | "all";      // "all" is only a filter, an image can't have it
}
