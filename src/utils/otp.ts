import { sendOtpToWhatsapp } from "./otp-service";

export const generateAndSendOTP = async ({
  number,
}: {
  number: string | number;
}) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    const response = await sendOtpToWhatsapp({ number, otp });
    return { otp, response };
  } catch (error) {
    console.error("Error sending OTP:", error);
    return null;
  }
};

export const extractBeforeAt = (input: string): string | null => {
  if (!input || !input.includes("@")) {
    return null;
  }
  return input.split("@")[0];
};
