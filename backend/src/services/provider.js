/* Choisit la source des données publiques : base SQL locale ou WooCommerce (DATA_SOURCE) */
import { env } from "../config/env.js";
import * as localProducts from "./product.service.js";
import * as localCategories from "./category.service.js";
import * as localCart from "./cart.service.js";
import * as localOrders from "./order.service.js";
import * as wooCatalog from "./woo/catalog.js";
import * as wooOrders from "./woo/orders.js";

export const isWoo = () => env.dataSource === "woocommerce";

export const catalog = {
  listProducts: (q) => (isWoo() ? wooCatalog.listProducts(q) : localProducts.listProducts(q)),
  getProductBySlug: (slug) => (isWoo() ? wooCatalog.getProductBySlug(slug) : localProducts.getProductBySlug(slug)),
  listCategories: () => (isWoo() ? wooCatalog.listCategories() : localCategories.listCategories())
};

export const shop = {
  quoteCart: (items, coupon) => (isWoo() ? wooOrders.quoteCart(items, coupon) : localCart.quoteCart(items, coupon)),
  createOrder: (input) => (isWoo() ? wooOrders.createOrder(input) : localOrders.createOrder(input)),
  trackOrder: (ref, phone) => (isWoo() ? wooOrders.trackOrder(ref, phone) : localOrders.trackOrder(ref, phone))
};
