import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/hooks/useAppSelector";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.user);

  const handleGoHome = () => {
    // Check if user is logged in (e.g., has an email or id in the state)
    if (user && user.email) {
      // Check if user is admin based on the admin email rule in your backend
      if (user.email === import.meta.env.VITE_ADMIN_EMAIL) {
        navigate("/adminDashboard");
      } else {
        navigate("/userDashboard");
      }
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-900 text-neutral-100 p-6">
      <AlertTriangle className="size-20 text-yellow-500 mb-6" />
      <h1 className="text-6xl font-bold mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-6">Page Not Found</h2>
      <p className="text-neutral-400 mb-8 text-center max-w-md">
        Oops! The page you are looking for doesn't exist or has been moved.
      </p>
      <Button onClick={handleGoHome} size="lg" className="bg-blue-600 hover:bg-blue-500 text-white">
        {user && user.email ? "Go to Dashboard" : "Go to Login"}
      </Button>
    </div>
  );
}