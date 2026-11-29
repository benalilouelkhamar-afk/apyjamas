import * as auth from "../services/auth.service.js";

export const login = async (req, res) => res.json(await auth.login(req.body.email, req.body.password));
export const me = (req, res) => res.json(req.admin);
export const changePassword = async (req, res) => { await auth.changePassword(req.admin.id, req.body.current, req.body.next); res.json({ ok: true }); };
