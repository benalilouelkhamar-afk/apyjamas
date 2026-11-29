import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { initDatabase } from "./db/knex.js";

const seeded = await initDatabase();
if (seeded) console.log(`Base créée et remplie ✔  (admin : ${env.admin.email} / ${env.admin.password})`);

createApp().listen(env.port, () => console.log(`API N&A → http://localhost:${env.port}/api`));
