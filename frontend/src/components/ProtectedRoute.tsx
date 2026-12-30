import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

// props = what the component receives. Here only "children": the page between the tags
//   <ProtectedRoute> <ProfilePage /> </ProtectedRoute>
interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, loading } = useAuth();

  // still asking the backend who we are
  if (loading) {
    return <p className="p-6">Loading...</p>;
  }

  if (!isAuthenticated) {
    return <div>You must be logged in to view this page.</div>;
  }

  return children;    // logged in -> show the page
};

export default ProtectedRoute;
