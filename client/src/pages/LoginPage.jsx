import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { CircleAlert, CircleCheck } from "lucide-react";
import AuthLayout from "./AuthLayout";
import FormField from "../components/ui/FormField";
import PasswordField from "../components/ui/PasswordField";
import Button from "../components/ui/Button";
import { homePathFor, useAuth } from "../context/AuthContext";
import { parseApiError } from "../utils/errors";
import useDocumentTitle from "../hooks/useDocumentTitle";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Only follow a saved destination if this role is allowed to see it.
export function resolveDestination(from, user) {
  const home = homePathFor(user);
  if (!from || from === "/" || from.startsWith("/login") || from.startsWith("/register")) return home;
  return from.startsWith(home) ? from : home;
}

export default function LoginPage() {
  useDocumentTitle("Sign in");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState("");
  const registered = location.state?.registered;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: location.state?.email || "", password: "" },
  });

  const onSubmit = async (values) => {
    setFormError("");
    try {
      const user = await login({ email: values.email.trim(), password: values.password });
      navigate(resolveDestination(location.state?.from, user), { replace: true });
    } catch (e) {
      const { status, message } = parseApiError(e);
      setFormError(status === 401 ? "That email and password don't match an account. Check both and try again." : message);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Welcome back. Sign in to see your events and bookings."
      footer={<>New to Admit? <Link to="/register" className="font-semibold text-ultra underline-offset-4 hover:underline">Create an account</Link></>}
    >
      {registered && !formError && (
        <div role="status" className="mb-5 flex items-start gap-2.5 rounded-panel bg-go-wash px-4 py-3 text-go">
          <CircleCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="font-medium">Account created. Sign in with your email and password.</p>
        </div>
      )}
      {formError && (
        <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-panel bg-stop-wash px-4 py-3 text-stop">
          <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="font-medium">{formError}</p>
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email", { required: "Enter your email address.", pattern: { value: EMAIL, message: "Enter a valid email address." } })}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password", { required: "Enter your password." })}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {isSubmitting ? "Signing in" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
