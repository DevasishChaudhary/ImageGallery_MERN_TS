import axiosInstance from "./axios.config";
import type { IApiResponse } from "../types/api.types";
import type { IImage, IImageBasic, IImageFilters } from "../types/image.types";

// ─────────────────────────────────────────────────────
// PICTURE URL: builds the address of the picture file from its filename
// ─────────────────────────────────────────────────────
export const getImageUrl = (filename: string): string => {
  return `${import.meta.env.VITE_SERVER_URL}/uploads/${filename}`;
};

// ─────────────────────────────────────────────────────
// GET ALL IMAGES (home feed)
// "= {}" lets us call getImages() with nothing, then search and category use their defaults
// IImage[] = an array of images
// ─────────────────────────────────────────────────────
export const getImages = async (
  { search = "", category = "all" }: IImageFilters = {}
): Promise<IApiResponse<IImage[]>> => {
  // params become ?search=...&category=...
  const response = await axiosInstance.get<IApiResponse<IImage[]>>("/images", {
    params: { search, category },
  });
  return response.data;
};

// ─────────────────────────────────────────────────────
// MY UPLOADS (profile page)
// ─────────────────────────────────────────────────────
export const getMyImages = async (): Promise<IApiResponse<IImage[]>> => {
  const response = await axiosInstance.get<IApiResponse<IImage[]>>("/images/mine");
  return response.data;
};

// ─────────────────────────────────────────────────────
// MY SAVED IMAGES (profile page, Saved tab)
// ─────────────────────────────────────────────────────
export const getSavedImages = async (): Promise<IApiResponse<IImage[]>> => {
  const response = await axiosInstance.get<IApiResponse<IImage[]>>("/images/saved");
  return response.data;
};

// ─────────────────────────────────────────────────────
// UPLOAD
// FormData is a built-in browser type, it holds: image (file), title, category
// careful: TypeScript can't check which fields are inside a FormData
// ─────────────────────────────────────────────────────
export const uploadImage = async (formData: FormData): Promise<IApiResponse<IImageBasic>> => {
  const response = await axiosInstance.post<IApiResponse<IImageBasic>>("/images", formData);
  return response.data;
};

// ─────────────────────────────────────────────────────
// DELETE MY IMAGE (IApiResponse without <T> = the response has no data)
// ─────────────────────────────────────────────────────
export const deleteImage = async (id: string): Promise<IApiResponse> => {
  const response = await axiosInstance.delete<IApiResponse>(`/images/${id}`);
  return response.data;
};

// ─────────────────────────────────────────────────────
// LIKE / UNLIKE (IImageBasic: has the new "likes", but no uploader name or commentCount)
// ─────────────────────────────────────────────────────
export const likeImage = async (id: string): Promise<IApiResponse<IImageBasic>> => {
  const response = await axiosInstance.post<IApiResponse<IImageBasic>>(`/images/${id}/like`);
  return response.data;
};

// ─────────────────────────────────────────────────────
// SAVE / UNSAVE
// ─────────────────────────────────────────────────────
export const saveImage = async (id: string): Promise<IApiResponse<IImageBasic>> => {
  const response = await axiosInstance.post<IApiResponse<IImageBasic>>(`/images/${id}/save`);
  return response.data;
};

// ─────────────────────────────────────────────────────
// DOWNLOAD: asks the backend for the file, then saves it on the computer
// ─────────────────────────────────────────────────────
export const downloadImage = async (id: string, filename: string): Promise<void> => {
  // Blob = the raw file. responseType tells axios, <Blob> tells TypeScript (we need both)
  const response = await axiosInstance.get<Blob>(`/images/${id}/download`, { responseType: "blob" });

  // make a temporary link to the file and click it to start the download
  const url = window.URL.createObjectURL(response.data);
  const link = document.createElement("a");   // TypeScript knows "a" is a link, so .href and .download exist
  link.href = url;
  link.download = filename;                   // name of the saved file
  document.body.appendChild(link);
  link.click();

  // clean up
  link.remove();
  window.URL.revokeObjectURL(url);
};
