import { Request, Response } from "express";

export async function getClientToken() {
  throw new Error("PayPal not configured - payment functionality disabled");
}

export async function createPaypalOrder(req: Request, res: Response) {
  return res.status(503).json({ error: "PayPal payment system not configured" });
}

export async function capturePaypalOrder(req: Request, res: Response) {
  return res.status(503).json({ error: "PayPal payment system not configured" });
}

export async function verifyPaypalTransaction(orderID: string) {
  console.warn("PayPal not configured - cannot verify transaction");
  return false;
}

export async function loadPaypalDefault(req: Request, res: Response) {
  return res.status(503).json({ error: "PayPal payment system not configured" });
}

export const ordersController = null;
