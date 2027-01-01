import { useState, useEffect } from "react";
import type { AxiosError } from "axios";
import { getMyImages, getSavedImages, deleteImage } from "../services/image.service";
import Navbar from "../components/Navbar";
import ImageCard from "../components/ImageCard";
import { useAuth } from "../context/AuthContext";
import type { IApiResponse } from "../types/api.types";
import type { IImage } from "../types/image.types";

const ProfilePage = () => {
  const { user } = useAuth();                 // IUserInfo | null, so we write user?.name below

  // only these two words are allowed, so a typo like setTab("upload") gives a red line
  const [tab, setTab] = useState<"uploads" | "saved">("uploads");
  const [images, setImages] = useState<IImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // load the list again whenever the tab changes
  useEffect(() => {
    const loadImages = async () => {
      setLoading(true);
      setError("");
      setImages([]);

      try {
        // both services return the same type, so result has one clear type
        const result = tab === "uploads" ? await getMyImages() : await getSavedImages();
        setImages(result.data);
      } catch (error) {
        setError((error as AxiosError<IApiResponse>).response?.data?.message || "Failed to load images");
      } finally {
        setLoading(false);
      }
    };

    loadImages();
  }, [tab]);

  // delete one of my images, then remove it from the list on screen
  const handleDelete = async (id: string): Promise<void> => {
    if (!window.confirm("Delete this image?")) return;

    try {
      await deleteImage(id);
      // "current" is the newest list, TypeScript knows it is an IImage[]
      setImages((current) => current.filter((image) => image._id !== id));
    } catch (error) {
      setError((error as AxiosError<IApiResponse>).response?.data?.message || "Delete failed");
    }
  };

  // on the Saved tab, an unsaved image should disappear from the list
  const handleSaveChanges = (id: string): void => {
    if (tab === "saved") {
      setImages((current) => current.filter((image) => image._id !== id));
    }
  };

  return (
    <div>
      <div className="min-h-screen bg-[#12001f] text-white">
        {/* no props: this page has no search box and no upload button */}
        <Navbar />

        <div className="mx-auto max-w-6xl p-4 sm:p-6">
          {/* Profile header */}
          <div className="mb-6 flex items-center gap-4">
            <div className="flex shrink-0 h-16 w-16 items-center justify-center rounded-full border border-gray-600 bg-gray-900 text-2xl font-bold text-white">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="break-words text-xl font-bold sm:text-2xl">{user?.name}</h1>
              <p className="break-words text-gray-300">{user?.email}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              onClick={() => setTab("uploads")}
              className={`rounded-full border border-gray-600 px-4 py-1 ${
                tab === "uploads" ? "bg-gray-900 text-white" : "bg-white/10 text-gray-200 hover:bg-white/20"
              }`}
            >
              My Uploads
            </button>
            <button
              onClick={() => setTab("saved")}
              className={`rounded-full border border-gray-600 px-4 py-1 ${
                tab === "saved" ? "bg-gray-900 text-white" : "bg-white/10 text-gray-200 hover:bg-white/20"
              }`}
            >
              Saved
            </button>
          </div>

          {error && <p className="mb-4 text-red-300">{error}</p>}
          {loading && <p className="text-gray-300">Loading...</p>}

          {!loading && images.length === 0 && !error && (
            <p className="text-gray-300">
              {tab === "uploads"
                ? "You haven't uploaded any images yet."
                : "You haven't saved any images yet."}
            </p>
          )}

          {/* Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* onDelete is optional in ImageCard, so passing undefined is allowed (no Delete button) */}
            {images.map((image) => (
              <ImageCard
                key={image._id}
                image={image}
                onDelete={tab === "uploads" ? handleDelete : undefined}
                onSaveChange={handleSaveChanges}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
