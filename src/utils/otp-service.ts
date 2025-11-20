import { Twilio } from "twilio";

const twilioClient = new Twilio(
  process.env.TWILIO_SMS_ACCOUNT_SID!,
  process.env.TWILIO_SMS_AUTH_TOKEN!
);

export const sendOtp = async ({
  number,
  otp,
}: {
  number: string | number;
  otp: string | number;
}) => {
  try {
    const formattedNumber = `${number}`;
    const supportNumber = "+2250768101008";
    const messageBody = `
*${otp}* est votre code de vérification.
Pour votre sécurité, ne partagez pas ce code.
Si vous avez des doutes ou des questions, contactez-nous au ${supportNumber}.
Ce code expire dans 10 minutes.
    `.trim();

    const sender = await twilioClient.messages.create({
      body: messageBody,
      from: process.env.TWILIO_WHATSAPP_NUMBER!,
      to: `whatsapp:${formattedNumber}`,
    });

    console.log("OTP sent successfully with twilio WhatsApp :", otp);

    return { status: true, messageSid: sender.sid };
  } catch (error: any) {
    console.error("Error sending OTP:", error);
    return { status: false, error: error.message, code: error.code };
  }
};

export const sendOtpToSms = async ({
  number,
  otp,
}: {
  number: string | number;
  otp: string | number;
}) => {
  try {
    const formattedNumber = `${number}`;
    const supportNumber = "+2250768101008";
    const messageBody = `
${otp} est votre code de vérification.
Pour votre sécurité, ne partagez pas ce code. 
Si vous avez des doutes ou des questions, contactez-nous au ${supportNumber}.
Ce code expire dans 10 minutes. 
    `.trim();
    const sender = await twilioClient.messages.create({
      body: messageBody,
      from: process.env.TWILIO_SMS_FROM_NUMBER!,
      to: `${formattedNumber}`,
    });
    console.log("OTP sent successfully with twilio SMS :", otp);
    return { status: true, messageSid: sender.sid };
  } catch (error: any) {
    console.error("Error sending OTP:", error);
    return { status: false, error: error.message, code: error.code };
  }
};

export const sendOtpToWhatsapp = async ({
  number,
  otp,
}: {
  number: string | number;
  otp: string | number;
}) => {
  try {
    const response = await fetch(
      `https://graph.facebook.com/v22.0/${process.env.META_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.META_ACCESS_TOKEN}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: number.toString().startsWith("+") ? number : `+225${number}`,
          type: "template",
          template: {
            name: process.env.META_TEMPLATE_ID,
            language: { code: "fr" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: otp.toString() },
                  { type: "text", text: "+2250768101008" },
                ],
              },
              {
                type: "button",
                sub_type: "url",
                index: "0",
                parameters: [
                  {
                    type: "text",
                    text: otp,
                  },
                ],
              },
            ],
          },
        }),
      }
    );

    const data = await response.json();
    console.log("OTP sent successfully with Meta WhatsApp :", data);
    return { status: true, data: data, message: "OTP sent successfully" };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: "Erreur API WhatsApp",
    };
  }
};
