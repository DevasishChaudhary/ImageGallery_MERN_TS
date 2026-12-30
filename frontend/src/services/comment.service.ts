import axiosInstance from "./axios.config";
import type { IApiResponse } from "../types/api.types";
import type { IComment } from "../types/comment.types";

// ─────────────────────────────────────────────────────
// LIST the comments of one image (newest first)
// ─────────────────────────────────────────────────────
export const getComments = async (imageId: string): Promise<IApiResponse<IComment[]>> => {
  const response = await axiosInstance.get<IApiResponse<IComment[]>>(`/comments/${imageId}`);
  return response.data;
};

// ─────────────────────────────────────────────────────
// ADD a comment to an image (gives back the new comment, with the author's name)
// careful: both parameters are strings, so TypeScript can't tell if you swap them
// ─────────────────────────────────────────────────────
export const addComment = async (imageId: string, text: string): Promise<IApiResponse<IComment>> => {
  const response = await axiosInstance.post<IApiResponse<IComment>>(`/comments/${imageId}`, { text });
  return response.data;
};

// ─────────────────────────────────────────────────────
// DELETE my own comment (the response has no data)
// ─────────────────────────────────────────────────────
export const deleteComment = async (commentId: string): Promise<IApiResponse> => {
  const response = await axiosInstance.delete<IApiResponse>(`/comments/${commentId}`);
  return response.data;
};
