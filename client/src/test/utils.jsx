import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ToastProvider } from "../context/ToastContext";
import { AuthProvider } from "../context/AuthContext";

const b64 = (o) => btoa(JSON.stringify(o)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

export function makeToken({ role = "user", userId = "u1", expiresInSec = 3600 } = {}) {
  return `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ userId, role, exp: Math.floor(Date.now() / 1000) + expiresInSec })}.sig`;
}

export const users = {
  user: { _id: "u1", name: "Asha Rao", email: "asha@example.com", role: "user" },
  admin: { _id: "a1", name: "Admin Person", email: "admin@example.com", role: "admin" },
};

export function signIn(role = "user", opts = {}) {
  localStorage.setItem("admit.session", JSON.stringify({ token: makeToken({ role, ...opts }), user: users[role] }));
}

export function renderWithProviders(ui, { route = "/" } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ToastProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

const inDays = (d) => new Date(Date.now() + d * 86400000).toISOString();
export const makeEvent = (over = {}) => ({
  _id: "64b000000000000000000001",
  title: "Harbour Lights Concert",
  description: "An evening by the water.",
  eventCode: "HARBOUR-1",
  date: inDays(10),
  venue: "Beach Road Arena",
  price: 750,
  totalSeats: 100,
  availableSeats: 40,
  createdBy: "a1",
  createdAt: inDays(-5),
  ...over,
});
export const makeBooking = (over = {}) => ({
  _id: "64c000000000000000000001",
  user: "u1",
  event: makeEvent(),
  quantity: 2,
  pricePerTicket: 750,
  totalPrice: 1500,
  status: "confirmed",
  createdAt: inDays(-1),
  ...over,
});
