import { Router } from "express";
import protects from "../middlewares/auth.middleware";
import { addComment, getComments, deleteComment } from "../controllers/comment.controller";

const router = Router();

// every path below starts with /api/comments (that part is added in server.ts)
// all routes are protected: protects runs first and sets req.user

// the name after ":" must match the controller's type:
// "/:imageId" goes with Request<{ imageId: string }>
// careful: TypeScript does NOT catch a spelling mistake here (like "/:imageid"),
// req.params.imageId would just be undefined when the request runs
router.get("/:imageId", protects, getComments);         // GET    /api/comments/:imageId   -> list the comments of an image
router.post("/:imageId", protects, addComment);         // POST   /api/comments/:imageId   -> add a comment to an image
router.delete("/:commentId", protects, deleteComment);  // DELETE /api/comments/:commentId -> delete my own comment

export default router;
