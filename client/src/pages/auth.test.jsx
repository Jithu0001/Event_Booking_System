import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "./LoginPage";
import RegisterPage from "./RegisterPage";
import { GuestRoute } from "../components/auth/ProtectedRoute";
import { makeToken, renderWithProviders, users } from "../test/utils";

const api = vi.hoisted(() => ({ login: vi.fn(), register: vi.fn() }));
vi.mock("../api/authApi", () => api);

const routes = (
  <Routes>
    <Route element={<GuestRoute />}>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
    </Route>
    <Route path="/app" element={<p>customer home</p>} />
    <Route path="/admin" element={<p>admin home</p>} />
  </Routes>
);

beforeEach(() => vi.clearAllMocks());

describe("Login", () => {
  it("validates before calling the API", async () => {
    const user = userEvent.setup();
    renderWithProviders(routes, { route: "/login" });
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Enter your email address.")).toBeInTheDocument();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Email"), "nope");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(api.login).not.toHaveBeenCalled();
  });

  it("signs a customer in and stores the token, not the password", async () => {
    api.login.mockResolvedValue({ user: users.user, token: makeToken() });
    const user = userEvent.setup();
    renderWithProviders(routes, { route: "/login" });
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Password"), "hunter2hunter2");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("customer home")).toBeInTheDocument();
    expect(api.login).toHaveBeenCalledWith({ email: "asha@example.com", password: "hunter2hunter2" });
    expect(localStorage.getItem("admit.session")).not.toContain("hunter2");
  });

  it("sends an admin to the admin console", async () => {
    api.login.mockResolvedValue({ user: users.admin, token: makeToken({ role: "admin" }) });
    const user = userEvent.setup();
    renderWithProviders(routes, { route: "/login" });
    await user.type(screen.getByLabelText("Email"), "admin@example.com");
    await user.type(screen.getByLabelText("Password"), "whatever1");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("admin home")).toBeInTheDocument();
  });

  it("shows invalid-credential feedback", async () => {
    api.login.mockRejectedValue({ response: { status: 401, data: { status: "error", message: "Invalid email or password" } } });
    const user = userEvent.setup();
    renderWithProviders(routes, { route: "/login" });
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/don't match an account/);
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    renderWithProviders(routes, { route: "/login" });
    const field = screen.getByLabelText("Password");
    expect(field).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(field).toHaveAttribute("type", "text");
  });
});

describe("Register", () => {
  it("checks length and matching passwords", async () => {
    const user = userEvent.setup();
    renderWithProviders(routes, { route: "/register" });
    await user.type(screen.getByLabelText("Full name"), "Asha");
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.type(screen.getByLabelText("Confirm password"), "different");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(screen.getByText("The passwords don't match.")).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
  });

  it("registers (sending only name, email, password) then lands on login with a success note", async () => {
    api.register.mockResolvedValue(users.user);
    const user = userEvent.setup();
    renderWithProviders(routes, { route: "/register" });
    await user.type(screen.getByLabelText("Full name"), "Asha Rao");
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Password"), "longenough1");
    await user.type(screen.getByLabelText("Confirm password"), "longenough1");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText(/Account created\. Sign in with your email/)).toBeInTheDocument();
    expect(api.register).toHaveBeenCalledWith({ name: "Asha Rao", email: "asha@example.com", password: "longenough1" });
    expect(screen.getByLabelText("Email")).toHaveValue("asha@example.com");
  });

  it("explains a rejected registration", async () => {
    api.register.mockRejectedValue({ response: { status: 500, data: { status: "error", message: "Internal server error" } } });
    const user = userEvent.setup();
    renderWithProviders(routes, { route: "/register" });
    await user.type(screen.getByLabelText("Full name"), "Asha");
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Password"), "longenough1");
    await user.type(screen.getByLabelText("Confirm password"), "longenough1");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/registered with this email before/));
  });
});
