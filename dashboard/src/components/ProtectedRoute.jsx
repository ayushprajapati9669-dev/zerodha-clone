import { useEffect, useState } from "react";
import axios from "axios";
import { FRONTEND_LOGIN_URL } from "../config/api";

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
    window.location.href = FRONTEND_LOGIN_URL;
    return null;
  }

  return children;
}

export default ProtectedRoute;
