export async function sendWhatsappMessageToCustomerForOrderConfirmation({
  to,
  firstName,
  lastName,
  orderId,
  orderIDall,
}: {
  to: string;
  firstName?: string;
  lastName?: string;
  orderId: string | number;
  orderIDall: string | number;
}) {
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
        to: to,
        type: "template",
        template: {
          name: process.env.META_ORDER_PLACE_TEMPLATE_ID,
          language: { code: "fr" },
          components: [
            {
              type: "body",
              parameters: [
                {
                  type: "text",
                  text: firstName || lastName || "Cher client",
                },
                { type: "text", text: orderId },
              ],
            },
            {
              type: "button",
              sub_type: "url",
              index: 0,
              parameters: [
                {
                  type: "text",
                  text: orderIDall,
                },
              ],
            },
          ],
        },
      }),
    }
  );
  return response.json();
}

export const sentmessageToAdmin = async ({
  orderId,
}: {
  orderId: string | number;
}) => {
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
        to: process.env.META_ADMIN_NUMBER,
        type: "template",
        template: {
          name: process.env.META_ORDER_PLACE_ALERT_ADMIN,
          language: { code: "fr" },
          components: [
            {
              type: "header",
              parameters: [
                {
                  type: "text",
                  text: orderId.toString(),
                },
              ],
            },
            {
              type: "body",
              parameters: [],
            },
          ],
        },
      }),
    }
  );
  return response.json();
};
