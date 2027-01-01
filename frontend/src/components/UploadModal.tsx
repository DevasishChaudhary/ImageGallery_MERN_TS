import { useState, useEffect, useRef } from "react";
import type { DragEvent, SubmitEvent } from "react";
import type { AxiosError } from "axios";
import { FaCloudUploadAlt, FaTimes, FaTrash } from "react-icons/fa";
import { uploadImage } from "../services/image.service";
import { CATEGORIES } from "../constants/categories";
import type { Category } from "../constants/categories";
import type { IApiResponse } from "../types/api.types";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB, same limit as the backend

interface UploadModalProps {
  onClose: () => void;            // closes the popup
  onUploaded: () => void;         // tells the page to reload the gallery
}

const UploadModal = ({ onClose, onUploaded }: UploadModalProps) => {
  const [title, setTitle] = useState("");

  // <Category> = only the allowed words. Without it the type would be "any string"
  const [category, setCategory] = useState<Category>("nature");

  // File is a built-in browser type (it has name, size, type). null = nothing chosen yet
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // this ref will point to the hidden <input>, React fills it after the first render
  const fileInputRef = useRef<HTMLInputElement>(null);

  // build a preview address for the chosen file, and free it afterwards
  useEffect(() => {
    if (!file) {
      // ESLint warns that this causes one extra render, which is fine for a small popup
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // close the popup with the Escape key
  useEffect(() => {
    // KeyboardEvent is NOT imported from React here: window.addEventListener
    // is plain browser code, so it uses the browser's own event type
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  // check the chosen file, then store it
  // undefined = the user opened the file window and pressed Cancel
  const selectFile = (selected: File | undefined): void => {
    if (!selected) return;
    setError("");

    if (!selected.type.startsWith("image/")) {
      setError("Only image files are allowed");
      return;
    }
    if (selected.size > MAX_SIZE) {
      setError("Image must be smaller than 5 MB");
      return;
    }
    setFile(selected);
  };

  // the drop happens on a <div>, so the type is DragEvent<HTMLDivElement>
  const handleDrop = (e: DragEvent<HTMLDivElement>): void => {
    e.preventDefault();           // stop the browser from opening the file
    setDragging(false);
    selectFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");

    // after this check TypeScript knows file is a File, not null
    if (!file) {
      setError("Please choose an image");
      return;
    }

    // files can't be sent as JSON, so we use FormData
    // careful: TypeScript does not check these names, they must match the backend
    const formData = new FormData();
    formData.append("title", title);
    formData.append("category", category);
    formData.append("image", file); // "image" must match upload.single("image") in the backend route

    setLoading(true);
    try {
      await uploadImage(formData);
      onUploaded();               // reload the gallery
      onClose();                  // close the popup
    } catch (error) {
      setError((error as AxiosError<IApiResponse>).response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    // clicking the dark background closes the popup
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      {/* stop clicks inside the card from reaching the background */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-gray-600 bg-gray-900 p-4 sm:p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Upload Image</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 hover:bg-white/10 hover:text-white"
            title="Close"
          >
            <FaTimes />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Drop zone / preview */}
          {preview ? (
            <div className="relative overflow-hidden rounded-xl">
              <img src={preview} alt="Preview" className="h-40 sm:h-64 w-full object-cover" />
              <button
                type="button"
                onClick={() => setFile(null)}
                className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-sm text-white hover:bg-black"
              >
                <FaTrash /> Remove
              </button>
            </div>
          ) : (
            // "?." because current is null until React has created the <input>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`flex h-40 sm:h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition ${
                dragging
                  ? "border-gray-400 bg-gray-700"
                  : "border-gray-600 bg-gray-800 hover:border-gray-400 hover:bg-gray-700"
              }`}
            >
              <FaCloudUploadAlt className="mb-2 text-5xl text-gray-300" />
              <p className="font-medium text-white">Drag and drop an image here</p>
              <p className="text-sm text-gray-400">or click to browse (max 5 MB)</p>
            </div>
          )}

          {/* hidden real file input */}
          {/* files can be null in the browser's types, so we write files?.[0] */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              selectFile(e.target.files?.[0]);
              e.target.value = "";  // forget the file, so choosing the same one again still triggers onChange
            }}
            className="hidden"
          />

          {/* Title */}
          <input
            type="text"
            placeholder="Give your image a title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2.5 text-white placeholder-gray-400 outline-none transition focus:border-gray-400 focus:ring-1 focus:ring-gray-400"
          />

          {/* Category chips */}
          {/* item is a Category (not just a string), so setCategory accepts it */}
          <div>
            <p className="mb-2 text-sm font-medium text-gray-300">Category</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setCategory(item)}
                  className={`rounded-full border px-4 py-1 text-sm capitalize transition ${
                    category === item
                      ? "border-gray-400 bg-gray-900 text-white"
                      : "border-gray-600 bg-white/10 text-gray-200 hover:bg-white/20"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-white/10 px-4 py-2 text-gray-200 hover:bg-white/20"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
