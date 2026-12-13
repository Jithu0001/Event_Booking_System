import { describe, expect, it } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen } from "@testing-library/react";
import ProtectedRoute from "./ProtectedRoute";
import { renderWithProviders, signIn } from "../../test/utils";

const tree = (
  <Routes>
    <Route path="/login" element={<p>login page</p>} />
    <Route element={<ProtectedRoute role="user" />}><Route path="/app" element={<p>user area</p>} /></Route>
    <Route element={<ProtectedRoute role="admin" />}><Route path="/admin" element={<p>admin area</p>} /></Route>
  </Routes>
);

describe("ProtectedRoute", () => {
  it("sends signed-out visitors to login", () => {
    renderWithProviders(tree, { route: "/app" });
    expect(screen.getByText("login page")).toBeInTheDocument();
  });
  it("lets a customer in but keeps them out of admin", () => {
    signIn("user");
    renderWithProviders(tree, { route: "/admin" });
    expect(screen.getByText("user area")).toBeInTheDocument();
    expect(screen.queryByText("admin area")).not.toBeInTheDocument();
  });
  it("lets an admin into admin and not the customer area", () => {
    signIn("admin");
    renderWithProviders(tree, { route: "/app" });
    expect(screen.getByText("admin area")).toBeInTheDocument();
  });
  it("treats an expired token as signed out", () => {
    signIn("user", { expiresInSec: -10 });
    renderWithProviders(tree, { route: "/app" });
    expect(screen.getByText("login page")).toBeInTheDocument();
    expect(localStorage.getItem("admit.session")).toBeNull();
  });
});
