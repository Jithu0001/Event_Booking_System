import api from "./client";

// The backend returns every event in one response: no query params, no pagination.
export const listEvents = async () => (await api.get("/events")).data.data.events;
export const getEvent = async (id) => (await api.get(`/events/${id}`)).data.data.event;
export const createEvent = async (payload) => (await api.post("/events", payload)).data.data.event;
export const updateEvent = async (id, payload) => (await api.patch(`/events/${id}`, payload)).data.data.event;
export const deleteEvent = async (id) => (await api.delete(`/events/${id}`)).data.data.event;

// POST /events/:id/add-seats { seats } -> { data: { event } }  (admin only; raises total and available seats)
export const addSeats = async (id, seats) => (await api.post(`/events/${id}/add-seats`, { seats })).data.data.event;
