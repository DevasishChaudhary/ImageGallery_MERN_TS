import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";

// getElementById returns "HTMLElement | null", because the id might not exist.
// "!" = "I'm sure it exists": <div id="root"> is in index.html
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* BrowserRouter gives every component access to the routes (useNavigate, Link) */}
    <BrowserRouter>
      {/* AuthProvider gives every component access to useAuth() */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
