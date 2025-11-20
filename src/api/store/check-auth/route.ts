import { Modules } from "@medusajs/framework/utils";
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { generateAndSendOTP } from "../../../utils/otp";

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const number = req.query.number as string;

  if (!number) {
    return res.status(400).json({ error: "Number is required", status: false });
  }

  const email = `${number}@example.com`;

  const customerModuleService = req.scope.resolve(Modules.CUSTOMER);
  const customers = await customerModuleService.listCustomers({ email });

  const response = await generateAndSendOTP({ number });

  if (!response?.otp || !response?.response) {
    return res.status(500).json({
      error: "Failed to send OTP, please try again later.",
      status: false,
    });
  }
  if (customers.length > 0) {
    const existingOtps = Array.isArray(customers[0].metadata?.otps)
      ? customers[0].metadata.otps
      : [];

    const newOtps = [
      ...existingOtps,
      { code: response.otp, created_at: new Date().toISOString() },
    ];

    await customerModuleService.updateCustomers(customers[0].id, {
      metadata: {
        otps: newOtps,
      },
    });

    return res.status(200).json({
      status: true,
      customer: customers[0].email,
      alreadyExists: true,
    });
  } else {
    const user = await customerModuleService.createCustomers({
      email,
      phone: number,
      metadata: {
        otps: [{ code: response.otp, created_at: new Date().toISOString() }],
      },
    });

    return res.status(200).json({
      status: true,
      customer: user.email,
      alreadyExists: false,
    });
  }
};
