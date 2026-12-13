import api from "./client";

// POST /auth/register -> { data: { user } }  (no token: the user must log in next)
export const register = async ({ name, email, password }) =>
  (await api.post("/auth/register", { name, email, password })).data.data.user;

// POST /auth/login -> { data: { user, token } }
export const login = async ({ email, password }) =>
  (await api.post("/auth/login", { email, password })).data.data;
