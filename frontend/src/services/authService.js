import { http } from "./http.js";

export const authService = {
  login: (email, password) => http("/admin/login", { method: "POST", body: { email, password } }),
  me: () => http("/admin/me", { auth: true }),
  changePassword: (current, next) => http("/admin/password", { method: "PUT", auth: true, body: { current, next } })
};
