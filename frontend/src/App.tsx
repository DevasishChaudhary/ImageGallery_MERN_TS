import { Routes, Route, Navigate } from "react-router-dom";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import ImageGalleryPage from "./pages/ImageGalleryPage";
import ProfilePage from "./pages/ProfilePage";
import ProtectedRoute from "./components/ProtectedRoute";

// no types to write here: App has no props and no state,
// and TypeScript already checks the props of every component we use
function App() {
  return (
    <Routes>
      {/* public */}
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* protected: login required */}
      {/* the page between the tags is the "children" prop of ProtectedRoute */}
      <Route
        path="/imagegallery"
        element={
          <ProtectedRoute>
            <ImageGalleryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* any other address goes to login */}
      {/* "replace" = the wrong address is not kept in the browser's Back history */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
