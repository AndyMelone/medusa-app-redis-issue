export const sendOtp = async ({
  number,
  otp,
}: {
  number: number;
  otp: number;
}) => {
  const sender = await fetch(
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
        to: number,
        type: "template",
        template: {
          name: process.env.META_TEMPLATE_ID,
          language: { code: "fr" },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: otp.toString() },
                { type: "text", text: number.toString() },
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

  return sender;
};
