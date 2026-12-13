import { Link } from "react-router-dom";
import Logo from "../components/brand/Logo";
import Button from "../components/ui/Button";
import { homePathFor, useAuth } from "../context/AuthContext";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  const { user, isAuthenticated } = useAuth();
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-md">
        <Link to="/" aria-label="Admit home"><Logo /></Link>
        <h1 className="mt-10 text-4xl font-bold">This page doesn't exist</h1>
        <p className="mt-3 text-ink-soft">The link may be out of date, or the address may have a typo.</p>
        <Button to={isAuthenticated ? homePathFor(user) : "/login"} className="mt-6">
          {isAuthenticated ? "Go to your dashboard" : "Go to sign in"}
        </Button>
      </div>
    </div>
  );
}
