import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  console.log("req", req.body);

  return res.status(200).json({ message: "Webhook received" });
};

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  console.log("req", req.query);

  return res.status(200).json({ message: "Webhook received" });
};
