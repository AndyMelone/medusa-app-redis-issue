import { SubscriberArgs, type SubscriberConfig } from "@medusajs/framework";
import {
  sendWhatsappMessageToCustomerForOrderConfirmation,
  sentmessageToAdmin,
} from "../utils/CustomerOrderConfirmation";
import { Modules } from "@medusajs/framework/utils";
import { formatDisplayId } from "../utils/formatDisplayId";

export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  try {
    const query = container.resolve("query");
    const orderModuleService = container.resolve(Modules.ORDER);
    const order = await orderModuleService.retrieveOrder(data.id);

    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["customer.*"],
      filters: { id: data.id },
    });

    const date = new Date(order.created_at);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    const formattedDate = `${day}/${month}/${year}`;

    await sendWhatsappMessageToCustomerForOrderConfirmation({
      to: order.email?.split(",")[0] || "",
      firstName: orders.at(0)?.customer?.first_name || "",
      lastName: orders.at(0)?.customer?.last_name || "",
      orderId: formatDisplayId(formattedDate, order.display_id),
      orderIDall: order.id,
    });

    await sentmessageToAdmin({
      orderId: formatDisplayId(formattedDate, order.display_id),
    });
  } catch (error) {
    console.log(error);
  }
}

export const config: SubscriberConfig = {
  event: `order.placed`,
};
