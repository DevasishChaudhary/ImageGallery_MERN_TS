import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { FaCamera, FaSearch, FaTimes, FaUpload } from "react-icons/fa";

// every prop has "?" (optional), because the pages use Navbar differently:
//   ImageGalleryPage passes all three
//   ProfilePage writes only <Navbar />, so it has no search box and no upload button
interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;   // a function that receives the typed text
  onUploadClick?: () => void;                 // a function that receives nothing
}

const Navbar = ({ searchQuery, onSearchChange, onUploadClick }: NavbarProps) => {
  const { user, logout } = useAuth();         // user is IUserInfo | null
  const navigate = useNavigate();

  const handleLogout = async (): Promise<void> => {
    await logout();
    navigate("/login");                       // go to the login page after logout
  };

  // first letter of the name, in capitals
  const initials = user?.name ? user.name.charAt(0).toUpperCase() : "?";

  return (
    <div>
      <nav className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-gray-600 bg-gray-900 px-4 py-3 sm:px-6 text-white">
        {/* Logo */}
        <Link to="/imagegallery" aria-label="ImageGallery" className="flex items-center gap-2 text-xl font-bold">
          <FaCamera /> <span className="hidden min-[400px]:inline">ImageGallery</span>
        </Link>

        {/* Search box: only on pages that pass onSearchChange */}
        {/* after "onSearchChange &&" TypeScript knows the function exists, so we can call it */}
        {onSearchChange && (
          <div className="relative order-last w-full md:order-none md:w-auto md:max-w-md md:flex-1">
            {/* magnifier icon */}
            <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            {/* "e" needs no type here: TypeScript knows it is the change event of an input */}
            <input
              type="text"
              placeholder="Search images..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-full bg-gray-800 py-2 pl-10 pr-10 text-white
                         placeholder-gray-400 outline-none ring-1 ring-gray-700
                         transition focus:bg-gray-700 focus:ring-2 focus:ring-gray-400"
            />

            {/* clear button: only when there is text */}
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                title="Clear"
              >
                <FaTimes />
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Upload button: only on pages that pass onUploadClick */}
          {onUploadClick && (
            <button
              onClick={onUploadClick}
              aria-label="Upload"
              className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2.5 sm:py-1.5 hover:bg-blue-700"
            >
              <FaUpload /> <span className="hidden sm:inline">Upload</span>
            </button>
          )}

          {/* Profile avatar */}
          <Link
            to="/profile"
            title={user?.name}
            className="flex items-center gap-2 rounded-full bg-gray-700 px-3 py-1.5 hover:bg-gray-600"
          >
            {initials}
          </Link>

          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 sm:px-4 rounded-md"
          >
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
