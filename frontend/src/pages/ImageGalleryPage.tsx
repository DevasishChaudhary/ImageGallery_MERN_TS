import { useState, useEffect } from "react";
import type { AxiosError } from "axios";
import Navbar from "../components/Navbar";
import UploadModal from "../components/UploadModal";
import ImageCard from "../components/ImageCard";
import { getImages } from "../services/image.service";
import { CATEGORIES } from "../constants/categories";
import type { Category } from "../constants/categories";
import type { IApiResponse } from "../types/api.types";
import type { IImage } from "../types/image.types";

const ImageGalleryPage = () => {
  const [images, setImages] = useState<IImage[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // the filter can be a real category OR the extra word "all"
  const [category, setCategory] = useState<Category | "all">("all");
  const [showModal, setShowModal] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);  // changing this number reloads the gallery after an upload
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // load the images when the page opens, or when searchQuery, category or reloadKey changes
  useEffect(() => {
    // wait 400ms after the user stops typing, then ask the backend
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getImages({ search: searchQuery, category });
        setImages(result.data);                   // result.data is an IImage[]
      } catch (error) {
        setError((error as AxiosError<IApiResponse>).response?.data?.message || "An error occurred while fetching images");
      } finally {
        setLoading(false);
      }
    }, 400);

    // cancel the previous timer if the user types again before 400ms
    return () => clearTimeout(timer);
  }, [searchQuery, category, reloadKey]);

  return (
    <div className="min-h-screen bg-[#12001f]">
      <div>
        {/* setSearchQuery fits onSearchChange, because both receive a string */}
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onUploadClick={() => setShowModal(true)}
        />

        <div className="p-4">
          {/* Category buttons */}
          {/* "as const" keeps the exact words. Without it item would be "any string",
              and setCategory(item) would give an error */}
          <div className="mb-4 flex flex-wrap gap-2">
            {(["all", ...CATEGORIES] as const).map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-full border border-gray-600 px-4 py-1 capitalize ${
                  category === item
                    ? "bg-gray-900 text-white"
                    : "bg-white/10 text-gray-200 hover:bg-white/20"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {error && <p className="mb-4 text-red-300">{error}</p>}
          {loading && <p className="text-gray-300">Loading...</p>}

          {!loading && images.length === 0 && !error && (
            <p className="text-gray-300">No images found.</p>
          )}

          {/* Image grid */}
          <div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {/* no onDelete here, so the cards show no Delete button on this page */}
              {images.map((image) => (
                <ImageCard key={image._id} image={image} />
              ))}
            </div>
          </div>
        </div>

        {/* Upload popup */}
        {showModal && (
          <UploadModal
            onClose={() => setShowModal(false)}
            onUploaded={() => setReloadKey((key) => key + 1)}
          />
        )}
      </div>
    </div>
  );
};

export default ImageGalleryPage;
