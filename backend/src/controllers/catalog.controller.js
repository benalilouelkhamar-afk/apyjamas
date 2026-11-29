import * as products from "../services/product.service.js";
import { listCategories } from "../services/category.service.js";
import { getSettings } from "../services/settings.service.js";

export const getProducts = async (req, res) => res.json(await products.listProducts(req.validQuery));
export const getProduct = async (req, res) => res.json(await products.getProductBySlug(req.params.slug));
export const getCategories = async (req, res) => res.json(await listCategories());

/* réglages publics uniquement */
export const getPublicSettings = async (req, res) => {
  const { shopName, whatsapp, whatsappDisplay, instagram, announcement, shippingFee, freeShippingFrom } = await getSettings();
  res.json({ shopName, whatsapp, whatsappDisplay, instagram, announcement, shippingFee, freeShippingFrom });
};
