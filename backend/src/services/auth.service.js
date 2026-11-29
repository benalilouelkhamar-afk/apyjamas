import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db/knex.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export async function login(email, password) {
  const a = await db("admins").whereRaw("lower(email) = ?", [email.toLowerCase()]).first();
  if (!a || !(await bcrypt.compare(password, a.password_hash))) throw ApiError.unauthorized("Email ou mot de passe incorrect.");
  const admin = { id: a.id, email: a.email, name: a.name };
  return { token: jwt.sign(admin, env.jwtSecret, { expiresIn: env.jwtExpiresIn }), admin };
}

export async function changePassword(id, current, next) {
  const a = await db("admins").where({ id }).first();
  if (!a || !(await bcrypt.compare(current, a.password_hash))) throw ApiError.badRequest("Mot de passe actuel incorrect.");
  await db("admins").where({ id }).update({ password_hash: await bcrypt.hash(next, 10), updated_at: db.fn.now() });
}
