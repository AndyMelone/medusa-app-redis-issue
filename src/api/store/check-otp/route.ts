import { Modules } from "@medusajs/framework/utils";
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";

interface OtpEntry {
  code: string;
  created_at: string;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const number = req.query.number as string;
  const otp = req.query.otp as string;

  console.log("Received number:", req.query);

  if (!number || !otp) {
    return res.status(400).json({
      status: false,
      data: null,
      error: "Email and OTP are required",
    });
  }

  const otpRegex = /^\d{6}$/;
  if (!otpRegex.test(otp)) {
    return res.status(400).json({
      status: false,
      data: null,
      error: "OTP must be a 6-digit number",
    });
  }

  const email = `${number}@example.com`;

  try {
    const customerModuleService = req.scope.resolve(Modules.CUSTOMER);
    const customers = await customerModuleService.listCustomers({ email });

    if (customers.length === 0) {
      return res.status(404).json({
        status: false,
        data: email,
        error: "User not found",
      });
    }

    const user = customers[0];

    const otps = Array.isArray(user.metadata?.otps)
      ? (user.metadata.otps as OtpEntry[])
      : [];

    if (otps.length === 0) {
      return res.status(400).json({
        status: false,
        data: email,
        error: "No OTPs found for this user",
      });
    }

    const recentOtp = otps.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0];

    if (recentOtp.code !== otp) {
      return res.status(400).json({
        status: false,
        data: email,
        error: "Invalid OTP",
      });
    }

    return res.status(200).json({
      status: true,
      data: { email, customer: user },
      error: null,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return res.status(500).json({
      status: false,
      data: email,
      error: "Internal server error",
      message: error.message || "Failed to verify OTP",
    });
  }
};
