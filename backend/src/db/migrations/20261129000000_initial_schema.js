/* Schéma initial de la boutique */
export async function up(knex) {
  /* MySQL n'accepte pas de valeur par défaut sur une colonne TEXT : l'application les remplit toujours */
  const mysql = knex.client.config.client === "mysql2";
  const text = (t, name, def) => (mysql ? t.text(name) : t.text(name).defaultTo(def));

  await knex.schema.createTable("categories", (t) => {
    t.increments("id");
    t.string("slug", 80).notNullable().unique();
    t.string("name", 80).notNullable();
    t.string("name_ar", 80).defaultTo("");
    t.string("description", 300).defaultTo("");
    t.string("image", 300).defaultTo("");
    t.integer("position").defaultTo(0);
    t.timestamps(true, true);
  });

  await knex.schema.createTable("products", (t) => {
    t.increments("id");
    t.string("slug", 100).notNullable().unique();
    t.string("name", 120).notNullable();
    t.integer("category_id").unsigned().references("id").inTable("categories").onDelete("SET NULL");
    t.integer("price").nullable().comment("DH ; null = prix sur WhatsApp");
    t.integer("old_price").nullable();
    t.string("badge", 30).nullable();
    text(t, "description", "");
    text(t, "sizes", "[]");
    text(t, "colors", "[]");
    text(t, "images", "[]");
    t.integer("stock").notNullable().defaultTo(0);
    t.boolean("active").notNullable().defaultTo(true);
    t.boolean("featured").notNullable().defaultTo(false);
    t.integer("position").defaultTo(0);
    t.timestamps(true, true);
    t.index(["category_id", "active"]);
  });

  await knex.schema.createTable("orders", (t) => {
    t.increments("id");
    t.string("ref", 20).notNullable().unique();
    t.string("customer_name", 80).notNullable();
    t.string("phone", 20).notNullable().index();
    t.string("city", 60).notNullable();
    t.string("address", 300).notNullable();
    t.string("note", 500).defaultTo("");
    t.integer("subtotal").notNullable();
    t.integer("shipping").notNullable().defaultTo(0);
    t.integer("discount").notNullable().defaultTo(0);
    t.integer("total").notNullable();
    t.string("coupon", 30).nullable();
    t.string("status", 20).notNullable().defaultTo("nouvelle").index();
    text(t, "admin_note", "");
    t.timestamps(true, true);
  });

  await knex.schema.createTable("order_items", (t) => {
    t.increments("id");
    t.integer("order_id").unsigned().notNullable().references("id").inTable("orders").onDelete("CASCADE");
    t.integer("product_id").unsigned().nullable().references("id").inTable("products").onDelete("SET NULL");
    t.string("name", 120).notNullable();
    t.string("slug", 100);
    t.string("image", 300);
    t.string("size", 30).defaultTo("");
    t.string("color", 40).defaultTo("");
    t.integer("price").notNullable();
    t.integer("qty").notNullable();
    t.integer("total").notNullable();
  });

  await knex.schema.createTable("coupons", (t) => {
    t.increments("id");
    t.string("code", 30).notNullable().unique();
    t.string("type", 10).notNullable().defaultTo("pct");
    t.integer("value").notNullable();
    t.integer("min_total").defaultTo(0);
    t.boolean("active").notNullable().defaultTo(true);
    t.integer("uses").defaultTo(0);
    t.timestamps(true, true);
  });

  await knex.schema.createTable("settings", (t) => {
    t.string("key", 60).primary();
    t.text("value");
  });

  await knex.schema.createTable("admins", (t) => {
    t.increments("id");
    t.string("email", 120).notNullable().unique();
    t.string("password_hash").notNullable();
    t.string("name", 80).defaultTo("");
    t.timestamps(true, true);
  });
}

export async function down(knex) {
  for (const t of ["admins", "settings", "coupons", "order_items", "orders", "products", "categories"]) await knex.schema.dropTableIfExists(t);
}
