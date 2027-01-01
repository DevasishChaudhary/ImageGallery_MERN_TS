import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import type { AxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import { getComments, addComment, deleteComment } from "../services/comment.service";
import type { IApiResponse } from "../types/api.types";
import type { IComment } from "../types/comment.types";

interface CommentSectionProps {
  imageId: string;                              // which image the comments belong to
  onCountChange?: (count: number) => void;      // optional: tells the parent the new number of comments
}

// ─────────────────────────────────────────────────────
// THE ERROR LINE USED IN EVERY CATCH
//   (error as AxiosError<IApiResponse>).response?.data?.message
// error is "unknown", so we say: it is an axios error, and its body looks like IApiResponse.
// the "?." parts are needed because there is no response when the server is down
// ─────────────────────────────────────────────────────

const CommentSection = ({ imageId, onCountChange }: CommentSectionProps) => {
  const { user } = useAuth();

  // [] alone doesn't tell TypeScript what the list will hold, so we write the type
  const [comments, setComments] = useState<IComment[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  // load the comments when the section opens
  useEffect(() => {
    const loadComments = async () => {
      try {
        const result = await getComments(imageId);
        setComments(result.data);
        if (onCountChange) onCountChange(result.data.length);
      } catch (error) {
        setError((error as AxiosError<IApiResponse>).response?.data?.message || "Failed to load comments");
      }
    };

    loadComments();
  }, [imageId, onCountChange]);

  // this function is written outside the JSX, so "e" needs a type:
  // the submit event of a <form> element
  const handleAdd = async (e: SubmitEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();                         // stop the browser from reloading the page
    if (!text.trim()) return;
    setError("");

    try {
      const result = await addComment(imageId, text);
      const updated = [result.data, ...comments];   // newest on top
      setComments(updated);
      if (onCountChange) onCountChange(updated.length);
      setText("");
    } catch (error) {
      setError((error as AxiosError<IApiResponse>).response?.data?.message || "Failed to add comment");
    }
  };

  const handleDelete = async (commentId: string): Promise<void> => {
    try {
      await deleteComment(commentId);
      const updated = comments.filter((c) => c._id !== commentId);   // keep all except the deleted one
      setComments(updated);
      if (onCountChange) onCountChange(updated.length);
    } catch (error) {
      setError((error as AxiosError<IApiResponse>).response?.data?.message || "Failed to delete comment");
    }
  };

  return (
    <div className="mt-3 border-t border-gray-600 pt-3">
      {error && <p className="mb-2 text-sm text-red-400">{error}</p>}

      {/* Add comment */}
      <form onSubmit={handleAdd} className="mb-3 flex gap-2">
        <input
          type="text"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          className="min-w-0 flex-1 rounded-md border border-gray-600 px-2 py-1 text-base lg:text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
        >
          Post
        </button>
      </form>

      {/* List */}
      <div className="max-h-48 space-y-2 overflow-y-auto">
        {comments.length === 0 && (
          <p className="text-sm text-gray-400">No comments yet. Be the first!</p>
        )}

        {/* "comment" needs no type: TypeScript knows it is an IComment from the state */}
        {comments.map((comment) => (
          <div key={comment._id} className="flex items-start justify-between gap-2 text-sm">
            <p className="min-w-0 break-words">
              <span className="font-semibold">{comment.userId?.name}: </span>
              {comment.text}
            </p>

            {/* delete only my own comments (author has "_id", the logged in user has "id") */}
            {comment.userId?._id === user?.id && (
              <button
                onClick={() => handleDelete(comment._id)}
                className="text-xs text-red-400 hover:underline"
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentSection;
