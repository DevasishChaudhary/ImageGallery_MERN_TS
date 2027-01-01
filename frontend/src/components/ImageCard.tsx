import { useState } from "react";
import type { AxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import { getImageUrl, likeImage, saveImage, downloadImage } from "../services/image.service";
import CommentSection from "./CommentSection";
import {
  FaHeart,
  FaRegHeart,
  FaBookmark,
  FaRegBookmark,
  FaDownload,
  FaRegComment,
  FaTrash,
} from "react-icons/fa";
import type { IApiResponse } from "../types/api.types";
import type { IImage } from "../types/image.types";

// the home feed passes only "image", the profile page passes all three
interface ImageCardProps {
  image: IImage;
  onDelete?: (id: string) => void;          // shows the Delete button when passed
  onSaveChange?: (id: string) => void;      // tells the Saved tab that a save changed
}

const ImageCard = ({ image, onDelete, onSaveChange }: ImageCardProps) => {
  const { user } = useAuth();

  // like and save data are kept in this card's own state,
  // so only this card re-renders on a click, not the whole feed
  // no <string[]> needed: TypeScript reads the type from image.likes
  // (|| [] protects us from old images in the database that have no likes/savedBy field)
  const [likes, setLikes] = useState(image.likes || []);
  const [savedBy, setSavedBy] = useState(image.savedBy || []);

  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(image.commentCount);

  // did I like / save this image?
  // likes is a string[], so includes() only accepts a string, and user can be null.
  // that is why we check "user !== null" first, then user.id is surely a string
  const isLiked = user !== null && likes.includes(user.id);
  const isSaved = user !== null && savedBy.includes(user.id);

  // is this image uploaded by me? (uploader has "_id", the logged in user has "id")
  const isOwner = image.userId?._id === user?.id;

  const handleLike = async (): Promise<void> => {
    try {
      const response = await likeImage(image._id);
      setLikes(response.data.likes);        // update from the backend response
    } catch (error) {
      console.error((error as AxiosError<IApiResponse>).response?.data?.message || "Like failed");
    }
  };

  const handleSave = async (): Promise<void> => {
    try {
      const response = await saveImage(image._id);
      setSavedBy(response.data.savedBy);    // update from the backend response
      if (onSaveChange) onSaveChange(image._id);    // let the Saved tab refresh
    } catch (error) {
      console.error((error as AxiosError<IApiResponse>).response?.data?.message || "Save failed");
    }
  };

  const handleDownload = async (): Promise<void> => {
    try {
      // file name = title + the original extension (".jpg", ".png", ...)
      const extension = image.filename.slice(image.filename.lastIndexOf("."));
      await downloadImage(image._id, `${image.title}${extension}`);
    } catch {
      console.error("Download failed");
    }
  };

  return (
    <div>
      <div className="overflow-hidden rounded-lg border-2 border-gray-600 bg-gray-900 text-white shadow">
        {/* Picture */}
        <img
          src={getImageUrl(image.filename)}
          alt={image.title}
          className="h-56 w-full object-cover"
        />

        <div className="p-4 space-y-2">
          {/* Title + category */}
          <div className="flex items-center justify-between gap-2">
            <h3 className="min-w-0 break-words font-semibold">{image.title}</h3>
            <span className="shrink-0 rounded-full bg-gray-700 px-2 py-0.5 text-xs capitalize">
              {image.category}
            </span>
          </div>

          {/* Uploader */}
          <p className="text-sm text-gray-400">by {image.userId?.name}</p>

          {/* Buttons */}
          <div className="mt-2 flex items-center justify-between">
            {/* Like */}
            <button
              onClick={handleLike}
              className="flex items-center gap-1 text-xl transition hover:scale-110"
              title="Like"
            >
              {isLiked ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-300" />}
              <span className="text-sm text-gray-300">{likes.length}</span>
            </button>

            {/* Save */}
            <button
              onClick={handleSave}
              className="text-xl transition hover:scale-110"
              title="Save"
            >
              {isSaved ? <FaBookmark className="text-purple-400" /> : <FaRegBookmark className="text-gray-300" />}
            </button>

            {/* Download */}
            <button
              onClick={handleDownload}
              className="text-xl text-gray-300 transition hover:scale-110 hover:text-blue-400"
              title="Download"
            >
              <FaDownload />
            </button>

            {/* Comments ("open" is the current value, TypeScript knows it is a boolean) */}
            <button
              onClick={() => setShowComments((open) => !open)}
              className="flex items-center gap-1 text-xl text-gray-300 transition hover:scale-110"
              title="Comments"
            >
              <FaRegComment />
              <span className="text-sm text-gray-300">{commentCount}</span>
            </button>

            {/* Delete: only my own images, and only if the page passes onDelete */}
            {isOwner && onDelete && (
              <button
                onClick={() => onDelete(image._id)}
                className="flex items-center gap-1 rounded bg-red-600 px-2 py-1 text-sm text-white hover:bg-red-700"
                title="Delete"
              >
                <FaTrash /> Delete
              </button>
            )}
          </div>

          {/* Comments: below the buttons */}
          {/* setCommentCount fits onCountChange, because both receive a number */}
          {showComments && (
            <CommentSection imageId={image._id} onCountChange={setCommentCount} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageCard;
