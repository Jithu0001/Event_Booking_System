import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { CircleAlert } from "lucide-react";
import AuthLayout from "./AuthLayout";
import FormField from "../components/ui/FormField";
import PasswordField from "../components/ui/PasswordField";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { parseApiError } from "../utils/errors";
import useDocumentTitle from "../hooks/useDocumentTitle";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  useDocumentTitle("Create account");
  const { register: registerUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [formError, setFormError] = useState({ message: "", details: [] });
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: "", email: "", password: "", confirm: "" },
  });

  const onSubmit = async ({ name, email, password }) => {
    setFormError({ message: "", details: [] });
    try {
      await registerUser({ name: name.trim(), email: email.trim(), password });
      toast.success("Account created. You can sign in now.");
      navigate("/login", { replace: true, state: { registered: true, email: email.trim() } });
    } catch (e) {
      const { status, message, details } = parseApiError(e);
      // The API answers a duplicate email with a generic 500, so say what's most likely.
      setFormError({
        message: status === 500 ? "We couldn't create the account. If you've registered with this email before, sign in instead." : message,
        details,
      });
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute. You'll use it to book tickets and manage your bookings."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-ultra underline-offset-4 hover:underline">Sign in</Link></>}
    >
      {formError.message && (
        <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-panel bg-stop-wash px-4 py-3 text-stop">
          <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">{formError.message}</p>
            {formError.details.length > 0 && <ul className="mt-1 list-disc pl-5 text-sm">{formError.details.map((d) => <li key={d}>{d}</li>)}</ul>}
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField label="Full name" autoComplete="name" error={errors.name?.message}
          {...register("name", { validate: (v) => v.trim().length > 0 || "Enter your name." })} />
        <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message}
          {...register("email", { required: "Enter your email address.", pattern: { value: EMAIL, message: "Enter a valid email address." } })} />
        <PasswordField label="Password" autoComplete="new-password" hint="At least 8 characters." error={errors.password?.message}
          {...register("password", { required: "Choose a password.", minLength: { value: 8, message: "Use at least 8 characters." } })} />
        <PasswordField label="Confirm password" autoComplete="new-password" error={errors.confirm?.message}
          {...register("confirm", { required: "Re-enter your password.", validate: (v) => v === getValues("password") || "The passwords don't match." })} />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {isSubmitting ? "Creating account" : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
