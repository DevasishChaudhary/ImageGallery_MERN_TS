import { Router } from "express";
import protects from "../middlewares/auth.middleware";
import upload from "../middlewares/upload.middleware";
import {
  uploadImage,
  getImages,
  getMyImages,
  deleteImage,
  getSavedImages,
  likeImage,
  saveImage,
  downloadImage,
} from "../controllers/image.controller";

const router = Router();

// every path below starts with /api/images (that part is added in server.ts)
// all routes are protected: protects runs first and sets req.user

router.get("/", protects, getImages);                         // GET    /api/images              -> home feed (search + category)

// 3 steps in order: check the token -> save the file -> run the controller
// "image" is the form field name, the frontend must send the file under this exact name
// upload.single() puts the saved file on req.file
router.post("/", protects, upload.single("image"), uploadImage); // POST   /api/images              -> upload an image

router.get("/mine", protects, getMyImages);                   // GET    /api/images/mine         -> profile page (only my images)
router.get("/saved", protects, getSavedImages);               // GET    /api/images/saved        -> images I saved

// ":id" is the image id, it matches Request<{ id: string }> in the controllers
router.delete("/:id", protects, deleteImage);                 // DELETE /api/images/:id          -> delete my own image
router.post("/:id/like", protects, likeImage);                // POST   /api/images/:id/like     -> like / unlike
router.post("/:id/save", protects, saveImage);                // POST   /api/images/:id/save     -> save / unsave
router.get("/:id/download", protects, downloadImage);         // GET    /api/images/:id/download -> download the file

export default router;
