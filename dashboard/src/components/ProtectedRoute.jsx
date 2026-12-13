import { useEffect, useState } from "react";
import axios from "axios";

const frontendLoginUrl = new URL(
  "/login",
  import.meta.env.VITE_FRONTEND_URL ||
    (import.meta.env.DEV ? "http://localhost:5173" : window.location.origin),
).toString();

function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const Response = await axios.get("/api/auth/me", {
          withCredentials: true,
        });

        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return <div>Checking authentication...</div>;
  }

  if (!isAuthenticated) {
    window.location.href = frontendLoginUrl;
    return null;
  }

  return children;
}

export default ProtectedRoute;
