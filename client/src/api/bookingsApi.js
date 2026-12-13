import api from "./client";

// POST /bookings { eventId, quantity } -> { data: { booking } }  (event is an id here)
export const createBooking = async ({ eventId, quantity }) =>
  (await api.post("/bookings", { eventId, quantity })).data.data.booking;

// GET /bookings/my-bookings -> { data: { bookings } }  (event is populated; null if deleted)
export const listMyBookings = async () => (await api.get("/bookings/my-bookings")).data.data.bookings;

// GET /bookings/:id -> { data: { booking } }  (event populated, own bookings only)
export const getBooking = async (id) => (await api.get(`/bookings/${id}`)).data.data.booking;

// POST /bookings/:id/cancel -> { data: { booking } }  (own, confirmed bookings before the event starts)
export const cancelBooking = async (id) => (await api.post(`/bookings/${id}/cancel`)).data.data.booking;
