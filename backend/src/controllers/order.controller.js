import * as orders from "../services/order.service.js";
import { shop } from "../services/provider.js";

export const quote = async (req, res) => res.json(await shop.quoteCart(req.body.items, req.body.coupon));
export const create = async (req, res) => res.status(201).json(await shop.createOrder(req.body));
export const track = async (req, res) => res.json(await shop.trackOrder(req.validQuery.ref, req.validQuery.phone));

/* admin */
export const list = async (req, res) => res.json(await orders.listOrders(req.query));
export const show = async (req, res) => res.json(await orders.getOrder(Number(req.params.id)));
export const update = async (req, res) => res.json(await orders.updateOrder(Number(req.params.id), req.body));
export const remove = async (req, res) => { await orders.deleteOrder(Number(req.params.id)); res.status(204).end(); };
export const customers = async (req, res) => res.json(await orders.listCustomers());
