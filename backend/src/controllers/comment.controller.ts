import { Request, Response } from "express";
// "as" renames the import, because the controllers below use the same names
import {
  addComment as addCommentService,
  getComments as getCommentsService,
  deleteComment as deleteCommentService,
} from "../services/comment.service";
import type { IApiResponse } from "../types/api.types";

// ─────────────────────────────────────────────────────
// TYPES TAKEN FROM THE SERVICES (so we don't write the comment's shape again)
// read it from the inside out:
//   typeof addCommentService  = the type of that function
//   ReturnType<...>           = what the function returns (a Promise, since it is async)
//   Awaited<...>              = what is inside the Promise after "await"
// ─────────────────────────────────────────────────────
type AddedComment = Awaited<ReturnType<typeof addCommentService>>;      // one comment
type CommentList = Awaited<ReturnType<typeof getCommentsService>>;      // an array of comments

// ─────────────────────────────────────────────────────
// ADD COMMENT: POST /api/comments/:imageId (protected)
// Request<URL params, response body, request body>
//   { imageId: string } = req.params, comes from ":imageId" in the URL
//   { text: string }    = req.body
// ─────────────────────────────────────────────────────
export const addComment = async (
  req: Request<{ imageId: string }, {}, { text: string }>,
  res: Response<IApiResponse<AddedComment>>
): Promise<void> => {
  try {
    const { imageId } = req.params;         // which image (from the URL)
    const { text } = req.body;              // the comment text
    const userId = req.user!.userId;        // who is writing (from the token, set by protects)

    const comment = await addCommentService({ imageId, userId, text });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: comment,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// GET COMMENTS OF AN IMAGE: GET /api/comments/:imageId (protected)
// ─────────────────────────────────────────────────────
export const getComments = async (
  req: Request<{ imageId: string }>,        // only the params matter here, there is no body
  res: Response<IApiResponse<CommentList>>
): Promise<void> => {
  try {
    const { imageId } = req.params;
    const comments = await getCommentsService(imageId);

    res.status(200).json({
      success: true,
      message: "Comments fetched successfully",
      data: comments,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

// ─────────────────────────────────────────────────────
// DELETE MY COMMENT: DELETE /api/comments/:commentId (protected)
// ─────────────────────────────────────────────────────
export const deleteComment = async (
  req: Request<{ commentId: string }>,
  res: Response<IApiResponse>               // no <T>: this response has no data
): Promise<void> => {
  try {
    const { commentId } = req.params;
    const userId = req.user!.userId;

    // the service needs both ids, so only the writer can delete the comment
    await deleteCommentService({ commentId, userId });

    res.status(200).json({ success: true, message: "Comment deleted successfully" });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};
