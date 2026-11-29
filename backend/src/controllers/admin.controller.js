import * as products from "../services/product.service.js";
import * as categories from "../services/category.service.js";
import * as coupons from "../services/coupon.service.js";
import * as settings from "../services/settings.service.js";
import { getDashboard } from "../services/stats.service.js";
import { ApiError } from "../utils/ApiError.js";

export const dashboard = async (req, res) => res.json(await getDashboard());

export const listProducts = async (req, res) => res.json(await products.listProducts({}, { includeInactive: true }));
export const showProduct = async (req, res) => res.json(await products.getProductById(Number(req.params.id)));
export const createProduct = async (req, res) => res.status(201).json(await products.createProduct(req.body));
export const updateProduct = async (req, res) => res.json(await products.updateProduct(Number(req.params.id), req.body));
export const deleteProduct = async (req, res) => { await products.deleteProduct(Number(req.params.id)); res.status(204).end(); };

export const upload = (req, res) => {
  if (!req.files?.length) throw ApiError.badRequest("Aucune image valide (jpg, png, webp, max 6 Mo).");
  res.status(201).json(req.files.map((f) => "/uploads/" + f.filename));
};

export const createCategory = async (req, res) => res.status(201).json(await categories.createCategory(req.body));
export const updateCategory = async (req, res) => res.json(await categories.updateCategory(Number(req.params.id), req.body));
export const deleteCategory = async (req, res) => { await categories.deleteCategory(Number(req.params.id)); res.status(204).end(); };

export const listCoupons = async (req, res) => res.json(await coupons.listCoupons());
export const createCoupon = async (req, res) => res.status(201).json(await coupons.createCoupon(req.body));
export const toggleCoupon = async (req, res) => res.json(await coupons.setCouponActive(Number(req.params.id), req.body.active));
export const deleteCoupon = async (req, res) => { await coupons.deleteCoupon(Number(req.params.id)); res.status(204).end(); };

export const getSettings = async (req, res) => res.json(await settings.getSettings());
export const updateSettings = async (req, res) => res.json(await settings.updateSettings(req.body));
