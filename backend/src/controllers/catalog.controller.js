import { catalog, isWoo } from "../services/provider.js";
import { getSettings } from "../services/settings.service.js";
import { env } from "../config/env.js";

export const getProducts = async (req, res) => res.json(await catalog.listProducts(req.validQuery));
export const getProduct = async (req, res) => res.json(await catalog.getProductBySlug(req.params.slug));
export const getCategories = async (req, res) => res.json(await catalog.listCategories());

/* réglages publics uniquement */
export const getPublicSettings = async (req, res) => {
  const { shopName, whatsapp, whatsappDisplay, instagram, announcement, shippingFee, freeShippingFrom } = await getSettings();
  res.json({
    shopName, whatsapp, whatsappDisplay, instagram, announcement, shippingFee, freeShippingFrom,
    source: isWoo() ? "woocommerce" : "local",
    ...(isWoo() ? { wooAdminUrl: `${env.woo.url}/wp-admin/admin.php?page=wc-orders` } : {})
  });
};
